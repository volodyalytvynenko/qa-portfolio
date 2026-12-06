FROM        node:21-bullseye-slim

RUN         apt update && apt install jq unzip ca-certificates curl git -y --no-install-recommends && \
            curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip" && \
            unzip awscliv2.zip && \
            ./aws/install && \
            rm awscliv2.zip && \
            rm -rf ./aws

COPY        . .

RUN         npm install