import request                                 from 'supertest';
import { describe, expect, beforeAll }         from '@jest/globals';

import {
    blockChainFacadeUrl
    } from '../../helpers/utils/env_vars';

describe('Running blockchain facade-API tests...', () => {
    
    it("should test blockchain health request [facade-api]", async () => {
        const getHealthRequest = await request(blockChainFacadeUrl) 
            .get("/health")
            expect(200)
            expect(getHealthRequest.body.health).toBeDefined
    });

    it("should test get Transactions request [facade-api]", async () => {
        const getTransactionsRequest = await request(blockChainFacadeUrl)
            .get("/explorer/transactions")
            expect(200)
            expect(getTransactionsRequest.body.sum).toBeDefined
    });
});
