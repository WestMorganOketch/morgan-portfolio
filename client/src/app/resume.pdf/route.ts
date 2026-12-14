import {
  PDFDocument,
  PageSizes,
  StandardFonts,
  PDFName,
  PDFString,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { resume } from "@/data/resume";
import { normalizeResumePdfText } from "@/lib/resumePdfText";

export const dynamic = "force-static";
export const runtime = "nodejs";

const PAGE_MARGIN = 46;
const BOTTOM_LIMIT = 43;
const BODY_SIZE = 10;
const BODY_LEADING = 12.8;
const SECTION_SIZE = 11.4;
const SECTION_LEADING = 23.5;

const palette = {
  ink: rgb(0.09, 0.125, 0.10),
  forest: rgb(0.192, 0.361, 0.271),
  forestDeep: rgb(0.145, 0.247, 0.176),
  muted: rgb(0.275, 0.325, 0.29),
  softMuted: rgb(0.39, 0.45, 0.40),
  rule: rgb(0.79, 0.84, 0.80),
  link: rgb(0.08, 0.30, 0.47),
};

function splitLongWord(word: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const chunks: string[] = [];
  let chunk = "";
  for (const character of word) {
    const candidate = chunk + character;
    if (chunk && font.widthOfTextAtSize(candidate, size) > maxWidth) {
      chunks.push(chunk);
      chunk = character;
    } else {
      chunk = candidate;
    }
  }
  if (chunk) chunks.push(chunk);
  return chunks;
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = normalizeResumePdfText(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const chunks = font.widthOfTextAtSize(word, size) > maxWidth
      ? splitLongWord(word, font, size, maxWidth)
      : [word];

    for (const chunk of chunks) {
      const candidate = line ? line + " " + chunk : chunk;
      if (line && font.widthOfTextAtSize(candidate, size) > maxWidth) {
        lines.push(line);
        line = chunk;
      } else {
        line = candidate;
      }
    }
  }

  if (line) lines.push(line);
  return lines;
}

export async function GET(): Promise<Response> {
  const document = await PDFDocument.create();
  document.setTitle("Morgan-West-Oketch-Resume");
  document.setAuthor(resume.name);
  document.setSubject("Résumé");
  document.setLanguage("en");
  document.setCreator("Morgan West Oketch Portfolio");
  document.setProducer("pdf-lib");

  const regular = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const oblique = await document.embedFont(StandardFonts.HelveticaOblique);
  const [width, height] = PageSizes.A4;
  const contentWidth = width - PAGE_MARGIN * 2;
  const right = width - PAGE_MARGIN;
  const pages: PDFPage[] = [];
  let page!: PDFPage;
  let y = 0;

  function addPage(firstPage = false) {
    page = document.addPage(PageSizes.A4);
    pages.push(page);
    page.drawRectangle({
      x: 0,
      y: height - 5,
      width,
      height: 5,
      color: palette.forest,
    });

    if (firstPage) {
      y = height - 45;
      return;
    }

    // Keep continuation pages clean and single-column: no textual running header.
    page.drawLine({
      start: { x: PAGE_MARGIN, y: height - 36 },
      end: { x: right, y: height - 36 },
      thickness: 0.7,
      color: palette.rule,
    });
    y = height - 50;
  }

  function ensureSpace(required: number) {
    if (y - required >= BOTTOM_LIMIT) return;
    if (pages.length >= 2) {
      throw new Error("The résumé content exceeds the two-page PDF limit.");
    }
    addPage(false);
  }

  function drawParagraph(
    text: string,
    font: PDFFont = regular,
    size = BODY_SIZE,
    leading = BODY_LEADING,
    color = palette.ink,
    indent = 0,
    after = 0,
  ) {
    const lines = wrapText(text, font, size, contentWidth - indent);
    for (const line of lines) {
      ensureSpace(leading);
      page.drawText(line, {
        x: PAGE_MARGIN + indent,
        y: y - size,
        size,
        font,
        color,
      });
      y -= leading;
    }
    y -= after;
  }

  function drawSectionHeading(title: string, firstLine: string) {
    const firstLineCount = wrapText(firstLine, regular, BODY_SIZE, contentWidth).length;
    ensureSpace(SECTION_LEADING + Math.max(1, firstLineCount) * BODY_LEADING);

    page.drawRectangle({
      x: PAGE_MARGIN,
      y: y - 12,
      width: 3,
      height: 11,
      color: palette.forest,
    });
    page.drawText(normalizeResumePdfText(title), {
      x: PAGE_MARGIN + 10,
      y: y - SECTION_SIZE,
      size: SECTION_SIZE,
      font: bold,
      color: palette.forestDeep,
    });
    page.drawLine({
      start: { x: PAGE_MARGIN + 10, y: y - 16 },
      end: { x: right, y: y - 16 },
      thickness: 0.65,
      color: palette.rule,
    });
    page.drawLine({
      start: { x: PAGE_MARGIN + 10, y: y - 16 },
      end: { x: PAGE_MARGIN + 49, y: y - 16 },
      thickness: 1.7,
      color: palette.forest,
    });
    y -= SECTION_LEADING;
  }

  function drawSubheading(title: string) {
    ensureSpace(BODY_LEADING);
    page.drawText(normalizeResumePdfText(title), {
      x: PAGE_MARGIN,
      y: y - 9.5,
      size: 9.8,
      font: bold,
      color: palette.forest,
    });
    y -= BODY_LEADING;
  }

  function drawSkill(label: string, items: string) {
    const prefix = normalizeResumePdfText(label + ": ");
    const prefixWidth = bold.widthOfTextAtSize(prefix, BODY_SIZE);
    const firstLineWidth = Math.max(80, contentWidth - prefixWidth - 2);
    const itemLines = wrapText(items, regular, BODY_SIZE, firstLineWidth);
    ensureSpace(BODY_LEADING);

    page.drawText(prefix, {
      x: PAGE_MARGIN,
      y: y - BODY_SIZE,
      size: BODY_SIZE,
      font: bold,
      color: palette.ink,
    });
    if (itemLines[0]) {
      page.drawText(itemLines[0], {
        x: PAGE_MARGIN + prefixWidth,
        y: y - BODY_SIZE,
        size: BODY_SIZE,
        font: regular,
        color: palette.ink,
      });
    }
    y -= BODY_LEADING;

    for (const line of itemLines.slice(1)) {
      ensureSpace(BODY_LEADING);
      page.drawText(line, {
        x: PAGE_MARGIN + 12,
        y: y - BODY_SIZE,
        size: BODY_SIZE,
        font: regular,
        color: palette.ink,
      });
      y -= BODY_LEADING;
    }
  }

  function drawBullet(text: string) {
    const indent = 12;
    const lines = wrapText(text, regular, BODY_SIZE, contentWidth - indent);
    for (let index = 0; index < lines.length; index += 1) {
      ensureSpace(BODY_LEADING);
      if (index === 0) {
        page.drawCircle({
          x: PAGE_MARGIN + 3,
          y: y - BODY_SIZE / 2 + 1,
          size: 2,
          color: palette.forest,
        });
      }
      page.drawText(lines[index], {
        x: PAGE_MARGIN + (index === 0 ? indent : indent + 1),
        y: y - BODY_SIZE,
        size: BODY_SIZE,
        font: regular,
        color: palette.ink,
      });
      y -= BODY_LEADING;
    }
  }

  function addExternalLinkAnnotation(
    targetPage: PDFPage,
    href: string,
    x: number,
    baseline: number,
    textWidth: number,
    size: number,
  ) {
    const annotation = document.context.register(document.context.obj({
      Type: "Annot",
      Subtype: "Link",
      P: targetPage.ref,
      Rect: [x, baseline - 2, x + textWidth, baseline + size + 2],
      Border: [0, 0, 0],
      F: 4,
      A: {
        Type: "Action",
        S: "URI",
        URI: PDFString.of(href),
      },
    }));

    // Explicitly update /Annots. This is reliably recognised by PDF.js and
    // keeps any earlier link annotations on the same page intact.
    const currentAnnotations = targetPage.node.Annots();
    const existingReferences = currentAnnotations
      ? Array.from({ length: currentAnnotations.size() }, (_, index) => currentAnnotations.get(index))
      : [];
    targetPage.node.set(PDFName.of("Annots"), document.context.obj([...existingReferences, annotation]));
  }

  function drawClickableContactLinks() {
    const size = 8.8;
    const leading = 12;
    const links = resume.links.map((link) => ({
      ...link,
      displayUrl: link.href.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    }));

    ensureSpace(leading);
    let x = PAGE_MARGIN;
    let lineY = y - size;

    links.forEach((link, index) => {
      const separator = index > 0 ? "   •   " : "";
      const separatorWidth = regular.widthOfTextAtSize(separator, size);
      const label = link.label + ": ";
      const labelWidth = regular.widthOfTextAtSize(label, size);
      const linkWidth = regular.widthOfTextAtSize(link.displayUrl, size);
      const requiredWidth = separatorWidth + labelWidth + linkWidth;

      if (x + requiredWidth > right && x > PAGE_MARGIN) {
        y -= leading;
        ensureSpace(leading);
        x = PAGE_MARGIN;
        lineY = y - size;
      }

      if (x > PAGE_MARGIN) {
        page.drawText(separator, {
          x,
          y: lineY,
          size,
          font: regular,
          color: palette.softMuted,
        });
        x += separatorWidth;
      }

      page.drawText(label, {
        x,
        y: lineY,
        size,
        font: regular,
        color: palette.muted,
      });
      x += labelWidth;

      page.drawText(link.displayUrl, {
        x,
        y: lineY,
        size,
        font: regular,
        color: palette.link,
      });
      page.drawLine({
        start: { x, y: lineY - 1 },
        end: { x: x + linkWidth, y: lineY - 1 },
        thickness: 0.4,
        color: palette.link,
      });
      addExternalLinkAnnotation(page, link.href, x, lineY, linkWidth, size);
      x += linkWidth;
    });

    y -= leading;
  }

  function drawClickableProjectUrl(href: string) {
    const size = 8.8;
    const leading = 12;
    const displayUrl = href.replace(/^https?:\/\//, "").replace(/\/$/, "");
    const prefix = "Project link: ";
    const prefixWidth = regular.widthOfTextAtSize(prefix, size);
    const lines = wrapText(displayUrl, regular, size, contentWidth - prefixWidth);

    lines.forEach((line, index) => {
      ensureSpace(leading);
      const lineY = y - size;
      const textX = index === 0 ? PAGE_MARGIN + prefixWidth : PAGE_MARGIN + prefixWidth;
      if (index === 0) {
        page.drawText(prefix, {
          x: PAGE_MARGIN,
          y: lineY,
          size,
          font: regular,
          color: palette.muted,
        });
      }
      const lineWidth = regular.widthOfTextAtSize(line, size);
      page.drawText(line, {
        x: textX,
        y: lineY,
        size,
        font: regular,
        color: palette.link,
      });
      page.drawLine({
        start: { x: textX, y: lineY - 1 },
        end: { x: textX + lineWidth, y: lineY - 1 },
        thickness: 0.4,
        color: palette.link,
      });
      addExternalLinkAnnotation(page, href, textX, lineY, lineWidth, size);
      y -= leading;
    });
  }

  addPage(true);

  // Minimal, one-column header: clear name, role headline, contact details, and real links.
  page.drawRectangle({
    x: PAGE_MARGIN,
    y: y - 2,
    width: 30,
    height: 2.2,
    color: palette.forest,
  });
  page.drawText("PROFESSIONAL RÉSUMÉ", {
    x: PAGE_MARGIN + 39,
    y: y - 6.8,
    size: 7.8,
    font: bold,
    color: palette.forest,
  });
  y -= 27;

  page.drawText(normalizeResumePdfText(resume.name), {
    x: PAGE_MARGIN,
    y: y - 28,
    size: 28,
    font: bold,
    color: palette.ink,
  });
  y -= 33;
  drawParagraph(resume.headline, bold, 9.4, 12, palette.forestDeep, 0, 2);
  drawParagraph(resume.location + "  •  " + resume.email, regular, 9.1, 12, palette.muted);
  drawClickableContactLinks();

  y -= 5;
  page.drawLine({
    start: { x: PAGE_MARGIN, y },
    end: { x: right, y },
    thickness: 0.8,
    color: palette.rule,
  });
  page.drawLine({
    start: { x: right - 92, y },
    end: { x: right, y },
    thickness: 2.4,
    color: palette.forest,
  });
  y -= 22;

  drawSectionHeading("Professional Summary", resume.summary);
  drawParagraph(resume.summary, regular, BODY_SIZE, BODY_LEADING, palette.ink, 0, 1);

  drawSectionHeading("Skills", resume.skills[0].label);
  let previousHeading = "";
  for (const skill of resume.skills) {
    if (skill.heading !== previousHeading) {
      if (previousHeading) y -= 4;
      drawSubheading(skill.heading);
      previousHeading = skill.heading;
      if (skill.heading === "Core Competencies") {
        // The labels preserve ATS keywords without repeating six sentence-length soft-skill explanations.
        const competencies = resume.skills
          .filter((item) => item.heading === "Core Competencies")
          .map((item) => item.items)
          .join(", ");
        drawParagraph(competencies, regular, BODY_SIZE, BODY_LEADING, palette.ink, 0, 3);
        continue;
      }
    }
    if (skill.heading === "Core Competencies") continue;
    drawSkill(skill.label, skill.items);
  }

  drawSectionHeading(
    "Experience",
    resume.experience[0].role + ", " + resume.experience[0].organisation,
  );
  for (const entry of resume.experience) {
    ensureSpace(BODY_LEADING * 2);
    drawParagraph(entry.role + ", " + entry.organisation, bold, 9.1, 11.8, palette.forestDeep);
    drawParagraph(entry.period + ", " + entry.location, oblique, 8.2, 10.5, palette.softMuted, 0, 1);
    for (const item of entry.bullets) drawBullet(item);
    y -= 4;
  }

  drawSectionHeading(
    "Projects",
    resume.projects[0].title + " — " + resume.projects[0].subtitle,
  );
  for (const project of resume.projects) {
    ensureSpace(BODY_LEADING * 2);
    drawParagraph(project.title + " — " + project.subtitle, bold, 10, 12.8, palette.forestDeep);
    if (project.href) drawClickableProjectUrl(project.href);
    drawParagraph(project.body, regular, BODY_SIZE, BODY_LEADING, palette.ink, 0, 4);
  }

  drawSectionHeading("Education", resume.education.qualification);
  drawParagraph(resume.education.qualification, bold, 8.9, 11.5, palette.forestDeep);
  drawParagraph(
    resume.education.institution + ", " + resume.education.location + " — " + resume.education.period,
    regular,
    BODY_SIZE,
    BODY_LEADING,
  );
  drawParagraph("Relevant Coursework: " + resume.education.coursework, regular, BODY_SIZE, BODY_LEADING, palette.ink, 0, 2);

  drawSectionHeading(
    "Certifications",
    resume.certifications[0].name + " — " + resume.certifications[0].issuer,
  );
  for (const certification of resume.certifications) {
    drawBullet(certification.name + " — " + certification.issuer + " (" + certification.date + ")");
  }

  drawSectionHeading("References", resume.references);
  drawParagraph(resume.references);

  // A subtle rule is the only footer element; essential contact details stay in the body.
  pages.forEach((pdfPage) => {
    pdfPage.drawLine({
      start: { x: PAGE_MARGIN, y: 35 },
      end: { x: right, y: 35 },
      thickness: 0.65,
      color: palette.rule,
    });
  });

  if (pages.length > 2) throw new Error("The résumé PDF must remain at two pages or fewer.");

  const pdfBytes = await document.save();
  const body = new Uint8Array(pdfBytes.byteLength);
  body.set(pdfBytes);
  return new Response(body.buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Morgan-West-Oketch-Resume.pdf"',
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
