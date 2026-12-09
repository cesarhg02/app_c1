// Pantallas de ejercicio que se descargan al abrirlas: cada módulo es un trozo aparte de JavaScript.
// El service worker los precachea todos, así que sin conexión funcionan igual.
import { lazy } from 'react';

export const ColView = lazy(() => import('../modules/collocations/ColView').then((m) => ({ default: m.ColView })));
export const NnView = lazy(() => import('../modules/nn/NnView').then((m) => ({ default: m.NnView })));
export const PvView = lazy(() => import('../modules/pv/PvView').then((m) => ({ default: m.PvView })));
export const RsView = lazy(() => import('../modules/rs/RsView').then((m) => ({ default: m.RsView })));
export const TestView = lazy(() => import('../modules/prepositions/TestView').then((m) => ({ default: m.TestView })));
export const Home = lazy(() => import('../modules/prepositions/Home').then((m) => ({ default: m.Home })));
export const Done = lazy(() => import('../modules/prepositions/Done').then((m) => ({ default: m.Done })));
export const WordList = lazy(() => import('../modules/prepositions/WordList').then((m) => ({ default: m.WordList })));
export const ExerciseHelp = lazy(() => import('./ExerciseHelp').then((m) => ({ default: m.ExerciseHelp })));
export const LegalScreen = lazy(() => import('./LegalScreen').then((m) => ({ default: m.LegalScreen })));
