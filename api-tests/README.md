# API Tests


## Launching tests
fisrt you need to setup 
variables:
ENV_NAME                         - application environment name
USER_POOL_ID                     - userpool id of target env
COGNITO_CLIENT_ID                - cognito client id of target userpool
USER_NAME                        - source user name
USER_PASSWORD                    - same user password for all users
SECOND_USER_NAME                 - target user name
SECOND_USER_PASSWORD             - target user password
NOT_VERIFIED_USER_NAME           - user without KYC verification
WALLET_USER_NAME                 - user used for wallet test
ORDERMANAGEMENT_USER_NAME        - user used for ordermanagement test
CREDIT_CARDS_USER_NAME           - user used for CC tests, KYC is not necessary
WALLET_DEPOSIT_USER_NAME         - user used for deposit test
MAIL_USER                        - user mail name to register
MAIL_PASSWORD                    - user password to register with
MAIL_HOST                        - mail imap host
MAIL_PORT                        - mail imap port


To launch tests:
1. run 'npm install' to install node dependencies
2. run 'npm test'
