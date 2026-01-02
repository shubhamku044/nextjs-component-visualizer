"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const analyzer_1 = require("./analyzer");
const path_1 = __importDefault(require("path"));
const root = path_1.default.resolve(__dirname, '../../../examples/playground');
console.log('Analyzing project at:', root);
const analyzer = new analyzer_1.Analyzer(root);
const result = analyzer.analyze();
console.log(JSON.stringify(result, null, 2));
