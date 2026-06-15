import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import type { ReportData } from "@/lib/actions/report";

// ─── Colors ──────────────────────────────────────────────────────────────────
const C = {
  primary: "#3d8b3d",
  primaryLight: "#c8e6c8",
  text: "#242320",
  muted: "#7a7670",
  border: "#e8e6e0",
  bgLight: "#f4f3ef",
  white: "#ffffff",
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  // Pages
  coverPage: { backgroundColor: C.white },
  contentPage: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: C.text,
    backgroundColor: C.white,
    paddingHorizontal: 48,
    paddingTop: 40,
    paddingBottom: 64,
  },
  // Cover header
  coverHeader: {
    backgroundColor: C.primary,
    paddingHorizontal: 48,
    paddingVertical: 48,
  },
  coverHeaderTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 30,
    color: C.white,
    letterSpacing: 3,
    marginBottom: 8,
  },
  coverHeaderSub: { fontSize: 12, color: C.primaryLight },
  // Cover body
  coverBody: {
    paddingHorizontal: 48,
    paddingTop: 100,
    alignItems: "center",
  },
  coverChildName: {
    fontFamily: "Helvetica-Bold",
    fontSize: 26,
    color: C.text,
    textAlign: "center",
    marginBottom: 6,
  },
  coverEd: { fontSize: 11, color: C.muted, textAlign: "center", marginBottom: 32 },
  coverQuarterBadge: {
    fontFamily: "Helvetica-Bold",
    fontSize: 15,
    color: C.primary,
    textAlign: "center",
    marginBottom: 6,
  },
  coverDateRange: { fontSize: 10, color: C.muted, textAlign: "center" },
  // Cover footer
  coverFooter: {
    position: "absolute",
    bottom: 30,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  coverFooterText: { fontSize: 8, color: C.muted },
  // Section header
  sectionTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 13,
    color: C.primary,
    marginBottom: 10,
    paddingBottom: 5,
    borderBottomWidth: 2,
    borderBottomColor: C.primary,
  },
  sectionGap: { marginTop: 22 },
  // Stat boxes
  statRow: { flexDirection: "row", marginBottom: 20 },
  statBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 4,
    padding: 12,
    alignItems: "center",
    marginRight: 10,
  },
  statBoxLast: {
    flex: 1,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 4,
    padding: 12,
    alignItems: "center",
  },
  statValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 20,
    color: C.text,
    marginBottom: 4,
  },
  statLabel: { fontSize: 8, color: C.muted, textAlign: "center" },
  // Table
  table: { borderWidth: 1, borderColor: C.border, marginBottom: 16 },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: C.bgLight,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  tableRowLast: { flexDirection: "row" },
  tableHeaderCell: {
    padding: 7,
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    color: C.muted,
  },
  tableCell: { padding: 7, fontSize: 9, color: C.text },
  tableCellMuted: { padding: 7, fontSize: 9, color: C.muted },
  // Body text
  bodyText: { fontSize: 10, color: C.text, lineHeight: 1.5, marginBottom: 10 },
  listItem: { fontSize: 10, color: C.text, lineHeight: 1.5, marginBottom: 5 },
  // Footer
  footer: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    borderTopWidth: 1,
    borderTopColor: C.primary,
    paddingTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: { fontSize: 8, color: C.muted },
  // Subject dot row
  dotRow: { flexDirection: "row", alignItems: "center", marginBottom: 2 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  // Journal highlight
  journalCard: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 4,
    padding: 10,
    marginBottom: 8,
  },
  journalDate: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    color: C.primary,
    marginBottom: 4,
  },
  journalContent: { fontSize: 9, color: C.text, lineHeight: 1.5 },
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
const QUARTER_LABELS = ["", "1º", "2º", "3º", "4º"];
const QUARTER_ORDINAL = ["", "primeiro", "segundo", "terceiro", "quarto"];
const TYPE_LABELS: Record<string, string> = {
  annual: "Anual",
  quarterly: "Trimestral",
  informal: "Informal",
};

function fmtDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-");
  const months = [
    "", "jan", "fev", "mar", "abr", "mai", "jun",
    "jul", "ago", "set", "out", "nov", "dez",
  ];
  return `${d}/${months[parseInt(m)]}/${y}`;
}

function fmtDateLong(dateStr: string): string {
  const [y, m, d] = dateStr.split("-");
  const months = [
    "", "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
  ];
  return `${parseInt(d)} de ${months[parseInt(m)]} de ${y}`;
}

function todayStr(): string {
  const now = new Date();
  return `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer({ child, quarter, year }: { child: { name: string }; quarter: number; year: number }) {
  return (
    <View fixed style={s.footer}>
      <Text style={s.footerText}>Hearth Homeschool — {child.name}</Text>
      <Text style={s.footerText}>{QUARTER_LABELS[quarter]}º Trimestre {year}</Text>
      <Text style={s.footerText} render={({ pageNumber }) => `Página ${pageNumber}`} />
    </View>
  );
}

// ─── Cover Page ───────────────────────────────────────────────────────────────
function CoverPage({ data }: { data: ReportData }) {
  const { child, quarter, year, dateRange } = data;
  return (
    <Page size="A4" style={s.coverPage}>
      {/* Green header */}
      <View style={s.coverHeader}>
        <Text style={s.coverHeaderTitle}>HEARTH</Text>
        <Text style={s.coverHeaderSub}>Relatório de Acompanhamento Educacional</Text>
      </View>

      {/* Body */}
      <View style={s.coverBody}>
        <Text style={s.coverChildName}>{child.name}</Text>
        <Text style={s.coverEd}>Educação Domiciliar</Text>
        <Text style={s.coverQuarterBadge}>
          {QUARTER_LABELS[quarter]}º Trimestre de {year}
        </Text>
        <Text style={s.coverDateRange}>
          {fmtDate(dateRange.start)} a {fmtDate(dateRange.end)}
        </Text>
      </View>

      {/* Footer */}
      <View style={s.coverFooter}>
        <Text style={s.coverFooterText}>Gerado em {todayStr()}</Text>
        <Text style={s.coverFooterText}>Página 1</Text>
      </View>
    </Page>
  );
}

// ─── Summary Page ─────────────────────────────────────────────────────────────
function SummaryPage({ data }: { data: ReportData }) {
  const { child, plan, quarter, year, sessionStats, subjectStats, books, assessments, competitions } = data;

  const summaryText =
    `No ${QUARTER_ORDINAL[quarter]} trimestre de ${year}, ${child.name} realizou ` +
    `${sessionStats.completed} sessões de estudo, completando ${sessionStats.completionRate}% ` +
    `do currículo planejado. Foram lidos ${books.length} ` +
    `${books.length === 1 ? "livro" : "livros"}, realizadas ${assessments.length} ` +
    `${assessments.length === 1 ? "avaliação" : "avaliações"} e participado de ` +
    `${competitions.length} ${competitions.length === 1 ? "competição" : "competições"}.`;

  const stats = [
    {
      value: `${sessionStats.completed}/${sessionStats.total}`,
      label: `Sessões Concluídas\n(${sessionStats.completionRate}%)`,
    },
    { value: String(books.length), label: "Livros Lidos" },
    { value: String(assessments.length), label: "Avaliações" },
    { value: String(competitions.length), label: "Competições" },
  ];

  return (
    <Page size="A4" style={s.contentPage}>
      <Text style={s.sectionTitle}>Resumo do Trimestre</Text>

      {/* Stat boxes */}
      <View style={s.statRow}>
        {stats.map((st, i) => (
          <View key={i} style={i < stats.length - 1 ? s.statBox : s.statBoxLast}>
            <Text style={s.statValue}>{st.value}</Text>
            <Text style={s.statLabel}>{st.label}</Text>
          </View>
        ))}
      </View>

      {/* Subject completion table */}
      {plan && subjectStats.length > 0 && (
        <>
          <View style={s.sectionGap} />
          <Text style={s.sectionTitle}>Desempenho por Disciplina</Text>
          <View style={s.table}>
            <View style={s.tableHeader}>
              <View style={{ flex: 3 }}><Text style={s.tableHeaderCell}>DISCIPLINA</Text></View>
              <View style={{ flex: 1 }}><Text style={s.tableHeaderCell}>PLANEJADO</Text></View>
              <View style={{ flex: 1 }}><Text style={s.tableHeaderCell}>CONCLUÍDO</Text></View>
              <View style={{ flex: 1 }}><Text style={s.tableHeaderCell}>TAXA</Text></View>
            </View>
            {subjectStats.map((sub, i) => {
              const rate = sub.planned > 0
                ? Math.round((sub.completed / sub.planned) * 100)
                : 0;
              const isLast = i === subjectStats.length - 1;
              return (
                <View key={sub.subjectId} style={isLast ? s.tableRowLast : s.tableRow}>
                  <View style={{ flex: 3, flexDirection: "row", alignItems: "center" }}>
                    <View style={[s.dot, { backgroundColor: sub.color, marginLeft: 7, marginRight: 6 }]} />
                    <Text style={{ ...s.tableCell, padding: 7, paddingLeft: 0 }}>{sub.subjectName}</Text>
                  </View>
                  <View style={{ flex: 1 }}><Text style={s.tableCell}>{sub.planned}</Text></View>
                  <View style={{ flex: 1 }}><Text style={s.tableCell}>{sub.completed}</Text></View>
                  <View style={{ flex: 1 }}><Text style={[s.tableCell, { fontFamily: "Helvetica-Bold" }]}>{rate}%</Text></View>
                </View>
              );
            })}
          </View>
        </>
      )}

      {/* Summary paragraph */}
      <View style={s.sectionGap} />
      <Text style={s.sectionTitle}>Síntese do Período</Text>
      <Text style={s.bodyText}>{summaryText}</Text>

      <Footer child={child} quarter={quarter} year={year} />
    </Page>
  );
}

// ─── Activities Page ──────────────────────────────────────────────────────────
function ActivitiesPage({ data }: { data: ReportData }) {
  const { child, plan, quarter, year, books, competitions } = data;

  return (
    <Page size="A4" style={s.contentPage}>
      {/* Subjects */}
      <Text style={s.sectionTitle}>Registro de Atividades por Disciplina</Text>
      {(plan?.subjects ?? []).length > 0 ? (
        (plan!.subjects).map((subject) => (
          <View key={subject.id} style={{ marginBottom: 8 }}>
            <View style={s.dotRow}>
              <View style={[s.dot, { backgroundColor: subject.color }]} />
              <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 10, color: C.text }}>
                {subject.name}
              </Text>
            </View>
            {subject.materials && (
              <Text style={{ ...s.bodyText, marginLeft: 16, marginBottom: 2, color: C.muted }}>
                {subject.materials}
              </Text>
            )}
          </View>
        ))
      ) : (
        <Text style={s.bodyText}>Nenhuma disciplina registrada.</Text>
      )}

      {/* Books */}
      <View style={s.sectionGap} />
      <Text style={s.sectionTitle}>Livros Lidos no Trimestre</Text>
      {books.length > 0 ? (
        books.map((book) => (
          <Text key={book.id} style={s.listItem}>
            {"• "}
            {book.title}
            {book.author ? ` — ${book.author}` : ""}
            {book.rating != null && book.rating > 0 ? ` (avaliação: ${book.rating}/5)` : ""}
          </Text>
        ))
      ) : (
        <Text style={s.bodyText}>Nenhum livro registrado neste trimestre.</Text>
      )}

      {/* Competitions */}
      <View style={s.sectionGap} />
      <Text style={s.sectionTitle}>Competições e Olimpíadas</Text>
      {competitions.length > 0 ? (
        competitions.map((comp) => (
          <Text key={comp.id} style={s.listItem}>
            {"• "}
            {comp.name}
            {comp.date ? ` — ${fmtDateLong(comp.date)}` : ""}
            {comp.result ? ` — ${comp.result}` : ""}
          </Text>
        ))
      ) : (
        <Text style={s.bodyText}>Nenhuma competição registrada neste trimestre.</Text>
      )}

      <Footer child={child} quarter={quarter} year={year} />
    </Page>
  );
}

// ─── Assessments Page ─────────────────────────────────────────────────────────
function AssessmentsPage({ data }: { data: ReportData }) {
  const { child, quarter, year, assessments, journalHighlights } = data;

  return (
    <Page size="A4" style={s.contentPage}>
      <Text style={s.sectionTitle}>Avaliações do Trimestre</Text>

      {assessments.length > 0 ? (
        <View style={s.table}>
          <View style={s.tableHeader}>
            <View style={{ flex: 1.2 }}><Text style={s.tableHeaderCell}>DATA</Text></View>
            <View style={{ flex: 2 }}><Text style={s.tableHeaderCell}>DISCIPLINA</Text></View>
            <View style={{ flex: 1.5 }}><Text style={s.tableHeaderCell}>TIPO</Text></View>
            <View style={{ flex: 0.7 }}><Text style={s.tableHeaderCell}>NOTA</Text></View>
            <View style={{ flex: 3 }}><Text style={s.tableHeaderCell}>OBSERVAÇÕES</Text></View>
          </View>
          {assessments.map((a, i) => {
            const isLast = i === assessments.length - 1;
            return (
              <View key={a.id} style={isLast ? s.tableRowLast : s.tableRow}>
                <View style={{ flex: 1.2 }}>
                  <Text style={s.tableCell}>{a.date ? fmtDate(a.date) : "—"}</Text>
                </View>
                <View style={{ flex: 2 }}>
                  <Text style={s.tableCell}>{a.subject?.name ?? "—"}</Text>
                </View>
                <View style={{ flex: 1.5 }}>
                  <Text style={s.tableCellMuted}>{TYPE_LABELS[a.type] ?? a.type}</Text>
                </View>
                <View style={{ flex: 0.7 }}>
                  <Text style={{ ...s.tableCell, fontFamily: "Helvetica-Bold" }}>
                    {a.grade != null ? String(a.grade) : "—"}
                  </Text>
                </View>
                <View style={{ flex: 3 }}>
                  <Text style={s.tableCellMuted}>{a.notes ?? ""}</Text>
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={s.bodyText}>Nenhuma avaliação registrada neste trimestre.</Text>
      )}

      {/* Journal highlights */}
      {journalHighlights.length > 0 && (
        <>
          <View style={s.sectionGap} />
          <Text style={s.sectionTitle}>Destaques do Período</Text>
          {journalHighlights.map((entry) => (
            <View key={entry.id} style={s.journalCard}>
              <Text style={s.journalDate}>{fmtDateLong(entry.date)}</Text>
              <Text style={s.journalContent}>
                {entry.content}
              </Text>
            </View>
          ))}
        </>
      )}

      <Footer child={child} quarter={quarter} year={year} />
    </Page>
  );
}

// ─── Main Document ────────────────────────────────────────────────────────────
export function ReportDocument({ data }: { data: ReportData }) {
  return (
    <Document
      title={`Relatório ${data.quarter}T${data.year} — ${data.child.name}`}
      author="Hearth Homeschool"
    >
      <CoverPage data={data} />
      <SummaryPage data={data} />
      <ActivitiesPage data={data} />
      <AssessmentsPage data={data} />
    </Document>
  );
}
