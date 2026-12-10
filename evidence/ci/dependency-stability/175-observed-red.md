# Observed TEST-211 failure (retained before synchronization fix)
PR #175 original head: 25b20124d6f29276d57bd0effbaf9f31313d84f0
Actions run: https://github.com/Punge089/classpulse/actions/runs/48216780112
Job: 148006522363, 2026-12-09T02:56:06Z

Unhandled Rejection: Error: offline
client/tests/sectionEligibility.test.tsx:61:14
rejectLoad(new Error("offline"));
Test Files: 7 passed (7)
Tests: 36 passed (36)
Errors: 1 error (nonzero exit)
Server: 332 passed. Later builds/browser/Docker were skipped after the client failure.

The test creates a deferred promise before rendering the audience component. Merely finding its initial loading text does not establish that the course-read mock has consumed that promise. Reject only after the course load starts, preserving the error and retry assertions.
