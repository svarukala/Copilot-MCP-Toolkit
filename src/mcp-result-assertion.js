import { boundedSnapshot, metadataDigest, requireMetadata } from './anonymous-metadata.js';
import { secretIssues } from './validation.js';

export function proofPassed(protocolStatus, backendAssertion) {
  return protocolStatus === 'protocol-success' && (!backendAssertion || backendAssertion.status === 'passed');
}

export function checkedResultAssertion(value, code = 'PROOF_SCHEMA_UNSUPPORTED') {
  const assertion = boundedSnapshot(value);
  requireMetadata(assertion && Object.keys(assertion).sort().join(',') === 'field,kind,maxItems,maxStringLength'
    && assertion.kind === 'json-array-string-field-v1'
    && typeof assertion.field === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(assertion.field)
    && !['constructor', 'prototype', 'password', 'api_key', 'access_token', 'secret'].includes(assertion.field)
    && Number.isInteger(assertion.maxItems) && assertion.maxItems >= 1 && assertion.maxItems <= 100
    && Number.isInteger(assertion.maxStringLength) && assertion.maxStringLength >= 1 && assertion.maxStringLength <= 4096,
  code);
  return assertion;
}
export function checkedResultAssertionEvidence(proof) {
  requireMetadata(proof.resultAssertion && typeof proof.resultAssertion === 'object'
    && !Array.isArray(proof.resultAssertion), 'METADATA_MISMATCH');
  const profile = checkedResultAssertion(proof.resultAssertion, 'METADATA_MISMATCH');
  const assertion = proof.backendAssertion;
  const unknown = proof.status === 'unknown';
  requireMetadata(assertion && Object.keys(assertion).sort().join(',') === (unknown
    ? 'kind,status' : 'assertionDigest,kind,rawResultRetained,status')
    && assertion.kind === profile.kind
    && (unknown ? assertion.status === 'not-evaluated' && /^[A-Z_]{2,60}$/.test(proof.errorCode ?? '')
      : ['protocol-success', 'tool-error'].includes(proof.status) && proof.errorCode === undefined
        && ['passed', 'failed'].includes(assertion.status)
        && (proof.status !== 'tool-error' || assertion.status === 'failed')
        && assertion.assertionDigest === metadataDigest(profile) && assertion.rawResultRetained === false),
  'METADATA_MISMATCH');
  return boundedSnapshot(assertion);
}
export function assessResultAssertion(reply, input) {
  const assertion = checkedResultAssertion(input);
  const verdict = passed => ({ kind: assertion.kind, status: passed ? 'passed' : 'failed',
    assertionDigest: metadataDigest(assertion), rawResultRetained: false });
  if (reply.isError === true || reply.structuredContent !== undefined || reply.content?.length !== 1
    || reply.content[0]?.type !== 'text' || typeof reply.content[0].text !== 'string'
    || Buffer.byteLength(reply.content[0].text) > 1048576 || secretIssues(reply.content[0].text)) return verdict(false);
  let value;
  try { value = JSON.parse(reply.content[0].text); }
  catch (error) { if (error instanceof SyntaxError) return verdict(false); throw error; }
  return verdict(Array.isArray(value) && value.length > 0 && value.length <= assertion.maxItems
    && value.every(item => item && typeof item === 'object' && !Array.isArray(item)
      && Object.keys(item).length === 1 && Object.hasOwn(item, assertion.field)
      && typeof item[assertion.field] === 'string' && item[assertion.field].trim().length > 0
      && item[assertion.field].length <= assertion.maxStringLength));
}
