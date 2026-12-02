import { forwardRef } from "react";
import { generatePdfHtml, type ReleveHtmlOptions } from "./releve/releve-html";

export const ReleveClientPdf = forwardRef<HTMLDivElement, ReleveHtmlOptions>(
  (props, ref) => <div ref={ref} dangerouslySetInnerHTML={{ __html: generatePdfHtml(props) }} />
);

ReleveClientPdf.displayName = 'ReleveClientPdf';
