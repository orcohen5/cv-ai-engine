import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  type IParagraphOptions,
  Packer,
  Paragraph,
  TabStopPosition,
  TabStopType,
  TextRun,
} from "docx";
import { saveAs } from "file-saver";
import type { TailoredCv } from "../api/types";

/** Word uses host RTL settings for plain runs; pin English CVs to LTR explicitly. */
const LTR_LANG = { value: "en-US" } as const;

function ltrRun(
  text: string,
  props: {
    bold?: boolean;
    italics?: boolean;
    size?: number;
    color?: string;
  } = {},
): TextRun {
  return new TextRun({
    text,
    rightToLeft: false,
    language: LTR_LANG,
    ...props,
  });
}

function ltrParagraph(options: IParagraphOptions): Paragraph {
  return new Paragraph({
    ...options,
    bidirectional: false,
  });
}

function sectionHeader(title: string): Paragraph {
  return ltrParagraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 120 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
    },
    children: [ltrRun(title, { bold: true, size: 24 })],
  });
}

function buildContactLine(cv: TailoredCv): string {
  const parts: string[] = [];
  const email = cv.email?.trim();
  const phone = cv.phone?.trim();
  const location = cv.location?.trim();
  if (email) parts.push(email);
  if (phone) parts.push(phone);
  if (location) parts.push(location);
  const li = cv.linkedin?.trim();
  const gh = cv.github?.trim();
  if (li) parts.push(`LinkedIn: ${li}`);
  if (gh) parts.push(`GitHub: ${gh}`);
  return parts.join(" | ");
}

export async function downloadCvAsDocx(cv: TailoredCv): Promise<void> {
  const contactLine = buildContactLine(cv);

  const children: Paragraph[] = [
    ltrParagraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [ltrRun(cv.full_name, { bold: true, size: 36 })],
    }),
  ];

  if (contactLine.length > 0) {
    children.push(
      ltrParagraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [ltrRun(contactLine, { color: "666666", size: 20 })],
      }),
    );
  }

  children.push(
    ltrParagraph({
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
      },
      spacing: { after: 180 },
    }),
    sectionHeader("PROFESSIONAL SUMMARY"),
    ltrParagraph({
      spacing: { after: 100 },
      children: [ltrRun(cv.professional_summary, { size: 22 })],
    }),
    sectionHeader("TECHNICAL SKILLS"),
  );

  for (const [category, skills] of Object.entries(cv.technical_skills)) {
    children.push(
      ltrParagraph({
        spacing: { after: 80 },
        children: [
          ltrRun(`${category}: `, { bold: true, size: 22 }),
          ltrRun(skills.join(", "), { size: 22 }),
        ],
      }),
    );
  }

  children.push(sectionHeader("EXPERIENCE"));
  for (const exp of cv.experience) {
    children.push(
      ltrParagraph({
        spacing: { before: 60, after: 40 },
        tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
        children: [
          ltrRun(exp.title, { bold: true, size: 22 }),
          ltrRun(` | ${exp.company}`, { size: 22 }),
          ltrRun("\t"),
          ltrRun(exp.period, { size: 22 }),
        ],
      }),
    );

    for (const highlight of exp.highlights) {
      children.push(
        ltrParagraph({
          spacing: { after: 40 },
          indent: { left: 360, hanging: 180 },
          children: [
            ltrRun("• ", { size: 22 }),
            ltrRun(highlight, { size: 22 }),
          ],
        }),
      );
    }
  }

  children.push(sectionHeader("EDUCATION"));
  for (const ed of cv.education) {
    children.push(
      ltrParagraph({
        spacing: { before: 60, after: 40 },
        tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
        children: [
          ltrRun(ed.degree, { bold: true, size: 22 }),
          ltrRun(` — ${ed.institution}`, { size: 22 }),
          ltrRun("\t"),
          ltrRun(ed.period, { size: 22 }),
        ],
      }),
    );

    if (ed.notes) {
      children.push(
        ltrParagraph({
          spacing: { after: 60 },
          children: [ltrRun(ed.notes, { italics: true, size: 20 })],
        }),
      );
    }
  }

  if (cv.additional.courses.length > 0 || cv.additional.languages.length > 0) {
    children.push(sectionHeader("ADDITIONAL"));
    if (cv.additional.courses.length > 0) {
      children.push(
        ltrParagraph({
          spacing: { after: 80 },
          children: [
            ltrRun("Courses: ", { bold: true, size: 22 }),
            ltrRun(cv.additional.courses.join(", "), { size: 22 }),
          ],
        }),
      );
    }
    if (cv.additional.languages.length > 0) {
      children.push(
        ltrParagraph({
          spacing: { after: 80 },
          children: [
            ltrRun("Languages: ", { bold: true, size: 22 }),
            ltrRun(cv.additional.languages.join(", "), { size: 22 }),
          ],
        }),
      );
    }
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: "Calibri",
            size: 22,
            rightToLeft: false,
            language: LTR_LANG,
          },
          paragraph: {},
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440,
              right: 1440,
              bottom: 1440,
              left: 1440,
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${cv.full_name.replace(/\s+/g, "_")}_CV.docx`);
}
