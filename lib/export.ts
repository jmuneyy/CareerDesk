import { strToU8, strFromU8, zipSync, unzipSync } from 'fflate'
export const mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const xml = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const unxml = (s: string) =>
  s.replaceAll('&quot;', '"').replaceAll('&gt;', '>').replaceAll('&lt;', '<').replaceAll('&amp;', '&')
const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const base = 'http://schemas.openxmlformats.org/'
const rel = base + 'officeDocument/2006/relationships'
const relationships = (body: string) =>
  declaration +
  '<Relationships xmlns="' +
  base +
  'package/2006/relationships">' +
  body +
  '</Relationships>'
export function createWord(text: string, email = '', linkedin = '') {
  if (
    !text.trim() ||
    /\[.{1,80}?\]|\{\{.*?\}\}|<[^>]+>|\b(TODO|TBD|INSERT HERE|YOUR NAME|YOUR EMAIL)\b|[\x00-\x08\x0b-\x0c\x0e-\x1f]/i.test(
      text,
    )
  )
    throw new Error('Fill in or remove placeholders before exporting.')
  if (linkedin && !/^https:\/\/(www\.)?linkedin\.com\/in\/[a-z0-9_%.-]+\/?$/i.test(linkedin))
    throw new Error('Use a verified https://www.linkedin.com/in/ profile URL in Portfolio.')
  const lines = text.replaceAll('\r\n', '\n').split('\n')
  if (email) lines.push(email)
  if (linkedin) lines.push(linkedin)
  const body = lines
    .map((s, i) => {
      const run =
        '<w:r><w:rPr><w:rFonts w:ascii="Calibri"/>' +
        (i === 0 ? '<w:b/><w:sz w:val="32"/>' : '<w:sz w:val="22"/>') +
        '</w:rPr><w:t xml:space="preserve">' +
        xml(s) +
        '</w:t></w:r>'
      return (
        '<w:p>' +
        (linkedin && i === lines.length - 1
          ? '<w:hyperlink r:id="contact">' + run + '</w:hyperlink>'
          : run) +
        '</w:p>'
      )
    })
    .join('')
  const bytes = zipSync(
    {
      '[Content_Types].xml': strToU8(
        declaration +
          '<Types xmlns="' +
          base +
          'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
      ),
      '_rels/.rels': strToU8(
        relationships(
          '<Relationship Id="document" Type="' + rel + '/officeDocument" Target="word/document.xml"/>',
        ),
      ),
      'word/document.xml': strToU8(
        declaration +
          '<w:document xmlns:w="' +
          base +
          'wordprocessingml/2006/main" xmlns:r="' +
          rel +
          '"><w:body>' +
          body +
          '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/></w:sectPr></w:body></w:document>',
      ),
      'word/_rels/document.xml.rels': strToU8(
        relationships(
          linkedin
            ? '<Relationship Id="contact" Type="' +
                rel +
                '/hyperlink" Target="' +
                xml(linkedin) +
                '" TargetMode="External"/>'
            : '',
        ),
      ),
    },
    { mtime: new Date('2025-01-01T00:00:00Z') },
  )
  const files = unzipSync(bytes)
  const doc = strFromU8(files['word/document.xml'])
  const extracted = Array.from(doc.matchAll(/<w:t [^>]*>(.*?)<\/w:t>/g), (m) => unxml(m[1]))
  const dest = strFromU8(files['word/_rels/document.xml.rels']).match(/Target="([^"]+)"/)?.[1] ?? ''
  if (extracted.join('\n') !== lines.join('\n') || unxml(dest) !== linkedin)
    throw new Error('The exported text or link failed verification. Review your document and try again.')
  return new Uint8Array(bytes)
}
