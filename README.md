# QA Portfolio

QA engineer portfolio: mobile and fintech testing.

| Folder | What is inside |
|---|---|
| [`testcases/`](testcases) | Manual test cases exported from Jira Xray (about 595 cases: mobile app UI, onboarding, KYC, payments, filters, settings, API) |
| [`api-tests/`](api-tests) | API autotests: TypeScript, Jest, AWS Cognito auth (`develop` and `staging` runs differ only by environment variables) |
| [`load-tests/`](load-tests) | Load tests: Kotlin, Gatling, Gradle. `develop` and `master` are two versions of the project |

Test user credentials were removed: `users.csv` in the load tests contains only the header (`login,password`).
