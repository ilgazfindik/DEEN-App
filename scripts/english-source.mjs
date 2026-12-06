import {fileURLToPath} from 'node:url';
import {questionBank} from './lib/release-source.mjs';
export const root=fileURLToPath(new URL('../',import.meta.url));
export const baseQuestions=questionBank();
export const sourceFields=['question_tr','explanation_tr','activity_type','options_tr','correct_answer','pairs','items','correct_order'];
export const getSource=q=>Object.fromEntries(sourceFields.map(k=>[k,q[k]??null]));
