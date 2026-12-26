import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

type Props = {
  clientFirstName: string;
  clientLastName: string;
  clientPhone: string;
  clientEmail: string;
  serviceName: string;
  dateLabel: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  price: string;
  note?: string;
  todayCount: number;
  weekCount: number;
};

export function NewBookingNotification({
  clientFirstName,
  clientLastName,
  clientPhone,
  clientEmail,
  serviceName,
  dateLabel,
  startTime,
  endTime,
  durationMinutes,
  price,
  note,
  todayCount,
  weekCount,
}: Props) {
  return (
    <Html lang="sr">
      <Head />
      <Preview>
        Nova rezervacija: {clientFirstName} {clientLastName} — {dateLabel} u {startTime}
      </Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={brand}>
            <Text style={brandText}>BRIKSI</Text>
            <Text style={brandSub}>BOOKING ADMIN</Text>
          </Section>

          <Hr style={hrTop} />

          <Section style={hero}>
            <Text style={heroLabel}>NOVA REZERVACIJA</Text>
            <Text style={heroTime}>{startTime}</Text>
            <Text style={heroDate}>{dateLabel}</Text>
            <Text style={heroService}>{serviceName} · {durationMinutes} min</Text>
          </Section>

          <Section style={clientCard}>
            <Text style={cardLabel}>KLIJENT</Text>
            <Text style={clientName}>{clientFirstName} {clientLastName}</Text>
            <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "12px" }}>
              <tbody>
                <tr>
                  <td style={{ paddingBottom: "8px" }}>
                    <a href={`tel:${clientPhone.replace(/\s/g, "")}`} style={contactLink}>
                      📞 {clientPhone}
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>
                    <a href={`mailto:${clientEmail}`} style={contactLink}>
                      ✉ {clientEmail}
                    </a>
                  </td>
                </tr>
              </tbody>
            </table>
          </Section>

          {note && (
            <Section style={noteBox}>
              <Text style={noteLabel}>NAPOMENA KLIJENTA</Text>
              <Text style={noteText}>"{note}"</Text>
            </Section>
          )}

          <Section style={detailsCard}>
            <DetailRow label="Datum" value={dateLabel} />
            <DetailRow label="Vreme" value={`${startTime} – ${endTime}`} highlight />
            <DetailRow label="Usluga" value={serviceName} />
            <DetailRow label="Trajanje" value={`${durationMinutes} min`} />
            <DetailRow label="Cena" value={`${price} RSD`} bold last />
          </Section>

          <Section style={statsWrap}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <tbody>
                <tr>
                  <td style={statCell}>
                    <Text style={statValue}>{todayCount}</Text>
                    <Text style={statLabel}>Danas</Text>
                  </td>
                  <td style={{ ...statCell, borderLeft: "1px solid #eeeeee" }}>
                    <Text style={statValue}>{weekCount}</Text>
                    <Text style={statLabel}>Ova nedelja</Text>
                  </td>
                </tr>
              </tbody>
            </table>
          </Section>

          <Section style={ctaWrap}>
            <Button style={ctaPrimary} href="https://booking.briksi.rs/admin/rezervacije">
              Otvori admin panel
            </Button>
          </Section>

          <Hr style={hrBottom} />

          <Section style={footer}>
            <Text style={footerSmall}>
              Briksi Booking System · Automatsko obaveštenje
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export default NewBookingNotification;

function DetailRow({
  label,
  value,
  highlight,
  bold,
  last,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  bold?: boolean;
  last?: boolean;
}) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", borderBottom: last ? "none" : "1px solid #eeeeee" }}>
      <tbody>
        <tr>
          <td style={{ padding: "12px 0", width: "40%" }}>
            <Text style={detailLabel}>{label}</Text>
          </td>
          <td style={{ padding: "12px 0", textAlign: "right" }}>
            <Text style={{
              ...detailValue,
              fontSize: highlight ? "18px" : "14px",
              fontWeight: highlight || bold ? 700 : 500,
              color: highlight ? "#0a0a0a" : "#0a0a0a",
            }}>
              {value}
            </Text>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

const body: React.CSSProperties = { backgroundColor: "#f5f5f5", fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', margin: 0, padding: "32px 0" };
const container: React.CSSProperties = { maxWidth: "560px", margin: "0 auto", backgroundColor: "#ffffff", padding: "40px 32px" };
const brand: React.CSSProperties = { textAlign: "center", paddingBottom: "8px" };
const brandText: React.CSSProperties = { color: "#0a0a0a", fontSize: "24px", fontWeight: 800, letterSpacing: "0.2em", margin: 0 };
const brandSub: React.CSSProperties = { color: "#0a0a0a", fontSize: "9px", fontWeight: 700, letterSpacing: "0.35em", margin: "4px 0 0 0" };
const hrTop: React.CSSProperties = { borderColor: "#eeeeee", borderTop: "1px solid #eeeeee", borderBottom: "none", margin: "24px 0" };
const hrBottom: React.CSSProperties = { borderColor: "#eeeeee", borderTop: "1px solid #eeeeee", borderBottom: "none", margin: "32px 0 24px 0" };
const hero: React.CSSProperties = { backgroundColor: "#0a0a0a", padding: "32px 24px", textAlign: "center", margin: "0 0 24px 0" };
const heroLabel: React.CSSProperties = { color: "#a1a1a1", fontSize: "10px", fontWeight: 700, letterSpacing: "0.3em", margin: "0 0 16px 0" };
const heroTime: React.CSSProperties = { color: "#ffffff", fontSize: "56px", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1, margin: "0 0 8px 0" };
const heroDate: React.CSSProperties = { color: "#cccccc", fontSize: "14px", fontWeight: 500, margin: "0 0 4px 0" };
const heroService: React.CSSProperties = { color: "#888888", fontSize: "12px", fontWeight: 500, margin: 0, letterSpacing: "0.05em" };
const clientCard: React.CSSProperties = { backgroundColor: "#fafafa", border: "1px solid #eeeeee", padding: "20px", margin: "0 0 16px 0" };
const cardLabel: React.CSSProperties = { color: "#999999", fontSize: "10px", fontWeight: 700, letterSpacing: "0.25em", margin: "0 0 8px 0" };
const clientName: React.CSSProperties = { color: "#0a0a0a", fontSize: "20px", fontWeight: 700, margin: "0 0 4px 0" };
const contactLink: React.CSSProperties = { color: "#0a0a0a", fontSize: "14px", fontWeight: 600, textDecoration: "underline", display: "inline-block", padding: "4px 0" };
const noteBox: React.CSSProperties = { backgroundColor: "#fffbe6", border: "1px solid #f5e6a8", padding: "16px 20px", margin: "0 0 16px 0", borderLeft: "3px solid #d4a017" };
const noteLabel: React.CSSProperties = { color: "#a07a00", fontSize: "10px", fontWeight: 700, letterSpacing: "0.25em", margin: "0 0 6px 0" };
const noteText: React.CSSProperties = { color: "#5a4a00", fontSize: "13px", lineHeight: 1.6, margin: 0, fontStyle: "italic" };
const detailsCard: React.CSSProperties = { backgroundColor: "#ffffff", border: "1px solid #eeeeee", padding: "8px 20px", margin: "0 0 24px 0" };
const detailLabel: React.CSSProperties = { color: "#999999", fontSize: "10px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", margin: 0 };
const detailValue: React.CSSProperties = { color: "#0a0a0a", margin: 0, lineHeight: 1.3 };
const statsWrap: React.CSSProperties = { backgroundColor: "#fafafa", border: "1px solid #eeeeee", padding: "8px 0", margin: "0 0 24px 0" };
const statCell: React.CSSProperties = { width: "50%", textAlign: "center", padding: "16px 8px" };
const statValue: React.CSSProperties = { color: "#0a0a0a", fontSize: "28px", fontWeight: 800, margin: 0, lineHeight: 1 };
const statLabel: React.CSSProperties = { color: "#999999", fontSize: "10px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", margin: "6px 0 0 0" };
const ctaWrap: React.CSSProperties = { textAlign: "center", padding: "8px 0 24px 0" };
const ctaPrimary: React.CSSProperties = { backgroundColor: "#0a0a0a", color: "#ffffff", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", padding: "14px 36px", borderRadius: "0px", textDecoration: "none", display: "inline-block" };
const footer: React.CSSProperties = { textAlign: "center", padding: 0 };
const footerSmall: React.CSSProperties = { color: "#bbbbbb", fontSize: "10px", letterSpacing: "0.05em" };