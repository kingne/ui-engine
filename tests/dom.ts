import { JSDOM } from 'jsdom';

const { window } = new JSDOM('<!doctype html><body/>');
Object.assign(globalThis, { window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
