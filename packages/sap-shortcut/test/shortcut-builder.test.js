'use strict';

const { buildShortcutContent, generateFilename } = require('../src/shortcut-builder');

describe('buildShortcutContent', () => {
  test('builds correct .SAP content with params', () => {
    const buffer = buildShortcutContent({
      systemName: 'PRD',
      client: '100',
      username: 'TESTUSER',
      language: 'HE',
      tcode: 'VA02',
      title: 'פתיחת הזמנה',
      params: [{ key: 'VBAK-VBELN', value: '12345' }],
    });

    // Decode — could be Windows-1255 or UTF-8
    const content = buffer.toString('utf8').replace(/^\uFEFF/, ''); // strip BOM if present

    expect(content).toContain('[System]');
    expect(content).toContain('Name=PRD');
    expect(content).toContain('Client=100');
    expect(content).toContain('[User]');
    expect(content).toContain('Name=TESTUSER');
    expect(content).toContain('Language=HE');
    expect(content).toContain('[Function]');
    expect(content).toContain('Command=*VA02 VBAK-VBELN=12345;');
    expect(content).toContain('Type=Transaction');
  });

  test('builds command without params', () => {
    const buffer = buildShortcutContent({
      systemName: 'ERD',
      client: '200',
      username: 'USER1',
      language: 'EN',
      tcode: 'SE38',
      title: 'ABAP Editor',
      params: [],
    });

    const content = buffer.toString('utf8').replace(/^\uFEFF/, '');
    expect(content).toContain('Command=*SE38');
    // Should NOT have trailing space when no params
    expect(content).not.toContain('Command=*SE38 ');
  });

  test('builds command with multiple params', () => {
    const buffer = buildShortcutContent({
      systemName: 'PRD',
      client: '100',
      username: 'USER1',
      language: 'HE',
      tcode: 'RECN',
      title: 'Contract',
      params: [
        { key: 'RECN_CONTRACT_X-BUKRS', value: '0300' },
        { key: 'RECN_CONTRACT_X-RECNNR', value: 'C001' },
      ],
    });

    const content = buffer.toString('utf8').replace(/^\uFEFF/, '');
    expect(content).toContain('Command=*RECN RECN_CONTRACT_X-BUKRS=0300;RECN_CONTRACT_X-RECNNR=C001;');
  });

  test('uses CRLF line endings', () => {
    const buffer = buildShortcutContent({
      systemName: 'PRD',
      client: '100',
      username: 'U',
      language: 'EN',
      tcode: 'VA02',
      title: 'Test',
      params: [],
    });

    const content = buffer.toString('utf8').replace(/^\uFEFF/, '');
    expect(content).toContain('\r\n');
    // Should not have bare \n
    const lines = content.split('\r\n');
    expect(lines.length).toBeGreaterThan(5);
  });

  test('builds command as empty when no tcode (home screen)', () => {
    const buffer = buildShortcutContent({
      systemName: 'PRD',
      client: '100',
      username: 'USER1',
      language: 'EN',
      tcode: null,
      title: 'SAP Home',
      params: [],
    });

    const content = buffer.toString('utf8').replace(/^﻿/, '');
    expect(content).toContain('Command=\r\n');
    expect(content).toContain('Title=SAP Home');
    expect(content).toContain('Type=Transaction');
  });
});

describe('generateFilename', () => {
  test('includes tcode and timestamp', () => {
    const filename = generateFilename('VA02');
    expect(filename).toMatch(/^VA02_\d+\.SAP$/);
  });

  test('uppercases tcode', () => {
    const filename = generateFilename('va02');
    expect(filename).toMatch(/^VA02_/);
  });

  test('uses SAP_HOME prefix when no tcode', () => {
    const filename = generateFilename(null);
    expect(filename).toMatch(/^SAP_HOME_\d+\.SAP$/);
  });
});
