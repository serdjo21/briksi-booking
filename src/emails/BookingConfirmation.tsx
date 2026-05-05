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
  firstName: string;
  serviceName: string;
  dateLabel: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  price: string;
  bookingId: string;
};

export function BookingConfirmation({
  firstName,
  serviceName,
  dateLabel,
  startTime,
  endTime,
  durationMinutes,
  price,
  bookingId,
}: Props) {
  return (
    <Html lang="sr">
      <Head />
      <Preview>Vaš termin je potvrđen — {dateLabel} u {startTime}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={brand}>
            <Text style={brandText}>BRIKSI</Text>
            <Text style={brandSub}>BARBERSHOP</Text>
          </Section>

          <Hr style={hrTop} />

          <Section style={statusWrap}>
            <Text style={statusBadge}>● POTVRĐENO</Text>
          </Section>

          <Section>
            <Text style={greeting}>Zdravo, {firstName}.</Text>
            <Text style={heading}>Vaš termin je rezervisan.</Text>
            <Text style={paragraph}>
              Radujemo se vašoj poseti. U nastavku su detalji rezervacije.
            </Text>
          </Section>

          <Section style={card}>
            <Row label="Datum" value={dateLabel} />
            <Row label="Vreme" value={`${startTime} – ${endTime}`} highlight />
            <Row label="Usluga" value={serviceName} />
            <Row label="Trajanje" value={`${durationMinutes} min`} />
            <Row label="Cena" value={`${price} RSD`} bold last />
          </Section>

          <Section style={ctaWrap}>
            <Button style={ctaPrimary} href="https://booking.briksi.rs/profil/rezervacije">
              Otvori u aplikaciji
            </Button>
            <Text style={ctaHint}>
              Termin je dodat u vaš profil. ICS fajl je u prilogu — dodajte ga u kalendar.
            </Text>
          </Section>

          <Section style={warningBox}>
            <Text style={warningTitle}>OTKAZIVANJE</Text>
            <Text style={warningText}>
              Termin možete otkazati u svom profilu, najkasnije <strong>1h pre</strong> početka. Posle toga, molimo Vas pozovite salon direktno.
            </Text>
          </Section>

          <Section style={locationWrap}>
            <Text style={locLabel}>LOKACIJA</Text>
            <Text style={locName}>Briksi Barbershop</Text>
            <Text style={locAddr}>Backa 25, Zemun · 11080 Beograd</Text>
            <a href="https://www.google.com/maps/dir/?api=1&destination=Backa+25,+Zemun,+Beograd" style={locLink}>
              Pokaži putokaz →
            </a>
          </Section>

          <Hr style={hrBottom} />

          <Section style={footer}>
            <Text style={footerStrong}>Briksi Barbershop</Text>
            <Text style={footerLine}>Backa 25, Zemun · 11080 Beograd</Text>
            <Text style={footerLine}>
              Pitanja?{" "}
              <a href="mailto:office@briksi.rs" style={footerLink}>office@briksi.rs</a>
            </Text>
            <Text style={footerSmall}>
              Rezervacija #{bookingId} · Ovo je automatska poruka.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export default BookingConfirmation;

function Row({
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
            <Text style={rowLabel}>{label}</Text>
          </td>
          <td style={{ padding: "12px 0", textAlign: "right" }}>
            <Text style={{
              ...rowValue,
              fontSize: highlight ? "20px" : "15px",
              fontWeight: highlight || bold ? 700 : 500,
              color: highlight ? "#CC0000" : "#0a0a0a",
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
const brandSub: React.CSSProperties = { color: "#999999", fontSize: "9px", fontWeight: 600, letterSpacing: "0.35em", margin: "4px 0 0 0" };
const hrTop: React.CSSProperties = { borderColor: "#eeeeee", borderTop: "1px solid #eeeeee", borderBottom: "none", margin: "24px 0" };
const hrBottom: React.CSSProperties = { borderColor: "#eeeeee", borderTop: "1px solid #eeeeee", borderBottom: "none", margin: "32px 0 24px 0" };
const statusWrap: React.CSSProperties = { textAlign: "center", marginBottom: "24px" };
const statusBadge: React.CSSProperties = { display: "inline-block", backgroundColor: "#f0f8f0", color: "#2d7a2d", fontSize: "10px", fontWeight: 700, letterSpacing: "0.25em", padding: "6px 14px", borderRadius: "999px", margin: 0 };
const greeting: React.CSSProperties = { color: "#999999", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", margin: "0 0 8px 0" };
const heading: React.CSSProperties = { color: "#0a0a0a", fontSize: "26px", fontWeight: 700, lineHeight: 1.2, margin: "0 0 12px 0", letterSpacing: "-0.02em" };
const paragraph: React.CSSProperties = { color: "#666666", fontSize: "14px", lineHeight: 1.6, margin: "0 0 24px 0" };
const card: React.CSSProperties = { backgroundColor: "#fafafa", border: "1px solid #eeeeee", padding: "8px 20px", margin: "8px 0 24px 0" };
const rowLabel: React.CSSProperties = { color: "#999999", fontSize: "10px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", margin: 0 };
const rowValue: React.CSSProperties = { color: "#0a0a0a", margin: 0, lineHeight: 1.3 };
const ctaWrap: React.CSSProperties = { textAlign: "center", padding: "8px 0 24px 0" };
const ctaPrimary: React.CSSProperties = { backgroundColor: "#0a0a0a", color: "#ffffff", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", padding: "14px 36px", borderRadius: "0px", textDecoration: "none", display: "inline-block" };
const ctaHint: React.CSSProperties = { color: "#999999", fontSize: "11px", lineHeight: 1.5, margin: "12px 0 0 0" };
const warningBox: React.CSSProperties = { backgroundColor: "#fdf2f2", border: "1px solid #f5d4d4", padding: "16px 20px", margin: "0 0 24px 0" };
const warningTitle: React.CSSProperties = { color: "#CC0000", fontSize: "10px", fontWeight: 700, letterSpacing: "0.25em", margin: "0 0 6px 0" };
const warningText: React.CSSProperties = { color: "#666666", fontSize: "13px", lineHeight: 1.6, margin: 0 };
const locationWrap: React.CSSProperties = { textAlign: "center", padding: "16px 0" };
const locLabel: React.CSSProperties = { color: "#999999", fontSize: "10px", fontWeight: 700, letterSpacing: "0.25em", margin: "0 0 8px 0" };
const locName: React.CSSProperties = { color: "#0a0a0a", fontSize: "15px", fontWeight: 700, margin: "0 0 4px 0" };
const locAddr: React.CSSProperties = { color: "#666666", fontSize: "13px", margin: "0 0 12px 0" };
const locLink: React.CSSProperties = { color: "#CC0000", fontSize: "12px", fontWeight: 600, textDecoration: "none", letterSpacing: "0.05em" };
const footer: React.CSSProperties = { textAlign: "center", padding: 0 };
const footerStrong: React.CSSProperties = { color: "#0a0a0a", fontSize: "12px", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", margin: "0 0 8px 0" };
const footerLine: React.CSSProperties = { color: "#888888", fontSize: "12px", lineHeight: 1.6, margin: "4px 0" };
const footerLink: React.CSSProperties = { color: "#CC0000", textDecoration: "none", fontWeight: 600 };
const footerSmall: React.CSSProperties = { color: "#bbbbbb", fontSize: "10px", marginTop: "16px", letterSpacing: "0.05em" };