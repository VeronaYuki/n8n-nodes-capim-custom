"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CapimExchangeRate = void 0;
const n8n_workflow_1 = require("n8n-workflow");
class CapimExchangeRate {
    constructor() {
        this.description = {
            displayName: 'Capim Exchange Rate',
            name: 'capimExchangeRate',
            icon: 'file:capimlogo.svg',
            group: ['input'],
            version: 1,
            description: 'Capim Basic Exchange Rate Node',
            defaults: {
                name: 'Capim Exchange Rate',
            },
            inputs: [n8n_workflow_1.NodeConnectionTypes.Main],
            outputs: [n8n_workflow_1.NodeConnectionTypes.Main],
            credentials: [
                {
                    name: 'capimExchangeRateApi',
                    required: true,
                },
            ],
            usableAsTool: true,
            requestDefaults: {
                baseURL: 'https://v6.exchangerate-api.com/v6',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    Authorization: '=Bearer {{$credentials.apiKey}}',
                },
            },
            properties: [
                {
                    displayName: 'Resource',
                    name: 'resource',
                    type: 'options',
                    noDataExpression: true,
                    options: [
                        {
                            name: 'Rate',
                            value: 'rate',
                        }
                    ],
                    default: 'rate',
                },
                {
                    displayName: 'Operation',
                    name: 'operation',
                    type: 'options',
                    noDataExpression: true,
                    displayOptions: {
                        show: {
                            resource: ['rate'],
                        },
                    },
                    options: [
                        {
                            name: 'Get Exchange Rate',
                            value: 'getExchangeRate',
                            description: 'Get the exchange rate',
                            action: 'Get exchange rate',
                            routing: {
                                request: {
                                    method: 'GET',
                                    url: '=/latest/{{$parameter["currency"]}}',
                                },
                            },
                        },
                    ],
                    default: 'getExchangeRate',
                },
                {
                    displayName: 'Currency',
                    name: 'currency',
                    type: 'string',
                    default: 'USD',
                    description: 'The trading pair currency (e.g., EUR, GBP, AED, etc.)',
                    displayOptions: {
                        show: {
                            resource: ['rate'],
                        },
                    },
                },
            ],
        };
    }
}
exports.CapimExchangeRate = CapimExchangeRate;
//# sourceMappingURL=CapimExchangeRate.node.js.map