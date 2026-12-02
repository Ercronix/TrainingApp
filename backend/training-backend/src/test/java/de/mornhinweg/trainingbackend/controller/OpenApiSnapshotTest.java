package de.mornhinweg.trainingbackend.controller;

import de.mornhinweg.trainingbackend.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.fail;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

/**
 * Keeps docs/openapi.json, the API contract the frontend's types are checked against, in step
 * with the code. It writes the current spec there and fails when that changed the file, so a run
 * after an API change updates the snapshot and a second run passes; CI, with the committed file,
 * fails until the new snapshot is committed. Then run {@code npm run api:types} in frontend/.
 */
@SpringBootTest(properties = {
    // Stable output, so the snapshot only changes when the API does
    "springdoc.writer-with-order-by-keys=true",
    "springdoc.writer-with-default-pretty-printer=true"})
@Import(TestcontainersConfiguration.class)
@AutoConfigureMockMvc
class OpenApiSnapshotTest {

  // Gradle runs tests from the project directory, backend/training-backend
  private static final Path SNAPSHOT = Path.of("../../docs/openapi.json");

  @Autowired
  private MockMvc mockMvc;

  @Test
  void committedSpecMatchesTheApi() throws Exception {
    String spec = mockMvc.perform(get("/api/docs/openapi.json"))
        .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8)
        .replace("\r\n", "\n").strip() + "\n";

    String committed = Files.exists(SNAPSHOT) ? Files.readString(SNAPSHOT) : "";
    if (!spec.equals(committed)) {
      Files.writeString(SNAPSHOT, spec);
      fail("The API changed, so docs/openapi.json was rewritten. Review and commit it, run "
          + "`npm run api:types` in frontend/ and fix what `npx tsc --noEmit` reports there.");
    }
  }
}
