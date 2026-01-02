import { Analyzer } from './analyzer';
import path from 'path';

const root = path.resolve(__dirname, '../../../examples/playground');
console.log('Analyzing project at:', root);

const analyzer = new Analyzer(root);
const result = analyzer.analyze();

console.log(JSON.stringify(result, null, 2));
