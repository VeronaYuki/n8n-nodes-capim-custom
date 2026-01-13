"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CapimExchangeRateApi = void 0;
class CapimExchangeRateApi {
    constructor() {
        this.name = 'capimExchangeRateApi';
        this.displayName = 'Capim Exchange Rate API';
        this.documentationUrl = 'https://www.exchangerate-api.com/docs/overview';
        this.properties = [
            {
                displayName: 'API Key',
                name: 'apiKey',
                type: 'string',
                typeOptions: {
                    password: true,
                },
                default: '',
                required: true,
                description: 'The API key for the Exchange Rate API',
            },
        ];
        this.test = {
            request: {
                baseURL: 'https://v6.exchangerate-api.com/v6',
                url: '/latest/EUR',
                method: 'GET',
                headers: {
                    Authorization: '=Bearer {{$credentials.apiKey}}',
                },
            },
        };
    }
}
exports.CapimExchangeRateApi = CapimExchangeRateApi;
//# sourceMappingURL=CapimExchangeRateApi.credentials.js.map