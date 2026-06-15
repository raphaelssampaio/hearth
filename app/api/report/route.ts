export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import ReactPDF from "@react-pdf/renderer";
import { getReportData } from "@/lib/actions/report";
import { ReportDocument } from "@/components/report-document";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const childId = searchParams.get("childId");
  const year = parseInt(searchParams.get("year") ?? "0", 10);
  const quarter = parseInt(searchParams.get("quarter") ?? "0", 10);

  if (!childId || !year || quarter < 1 || quarter > 4) {
    return NextResponse.json(
      { error: "Parâmetros inválidos: childId, year e quarter (1-4) são obrigatórios." },
      { status: 400 },
    );
  }

  const data = await getReportData(childId, year, quarter as 1 | 2 | 3 | 4);

  const buffer = await ReactPDF.renderToBuffer(ReportDocument({ data }));

  const filename = `relatorio-${quarter}T${year}-${data.child.name.toLowerCase().replace(/\s+/g, "-")}.pdf`;

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
