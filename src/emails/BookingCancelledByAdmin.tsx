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
};

export function BookingCancelledByAdmin({
  firstName,
  serviceName,
  dateLabel,
  startTime,
}: Props) {
  return (
    <Html lang="sr">
      <Head />
      <Preview>Vaš termin je otkazan — {dateLabel}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={brand}>
            <Text style={brandText}>BRIKSI</Text>
            <Text style={brandSub}>BARBERSHOP</Text>
          </Section>

          <Hr style={hrTop} />

          <Section style={statusWrap}>
            <Text style={statusBadge}>● TERMIN OTKAZAN</Text>
          </Section>

          <Section>
            <Text style={greeting}>Zdravo, {firstName}.</Text>
            <Text style={heading}>Nažalost, moramo da otkažemo Vaš termin.</Text>
            <Text style={paragraph}>
              Iz neočekivanih razloga, termin koji ste rezervisali nije moguće održati. Iskreno se izvinjavamo zbog neprijatnosti.
            </Text>
          </Section>

          <Section style={card}>
            <Text style={cardLabel}>OTKAZANI TERMIN</Text>
            <Text style={cardDate}>{dateLabel}</Text>
            <Text style={cardTime}>u {startTime}</Text>
            <Text style={cardService}>{serviceName}</Text>
          </Section>

          <Section style={ctaWrap}>
            <Button style={ctaPrimary} href="https://booking.briksi.rs/zakazi">
              Zakažite novi termin
            </Button>
            <Text style={ctaHint}>
              Slobodno nas kontaktirajte ako želite da pomognemo oko izbora termina.
            </Text>
          </Section>

          <Section style={contactBox}>
            <Text style={contactTitle}>POTREBNA POMOĆ?</Text>
            <Text style={contactText}>
              <a href="mailto:office@briksi.rs" style={contactLink}>office@briksi.rs</a>
              {" · "}
              <a href="tel:+381648036363" style={contactLink}>+381 64 8036363</a>
            </Text>
          </Section>

          <Hr style={hrBottom} />

          <Section style={footer}>
            <Text style={footerStrong}>Briksi Barbershop</Text>
            <Text style={footerLine}>Bačka 25, Zemun · 11080 Beograd</Text>
            <Text style={footerSmall}>
              Ovo je automatska poruka.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export default BookingCancelledByAdmin;

const body: React.CSSProperties = { backgroundColor: "#f5f5f5", fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', margin: 0, padding: "32px 0" };
const container: React.CSSProperties = { maxWidth: "560px", margin: "0 auto", backgroundColor: "#ffffff", padding: "40px 32px" };
const brand: React.CSSProperties = { textAlign: "center", paddingBottom: "8px" };
const brandText: React.CSSProperties = { color: "#0a0a0a", fontSize: "24px", fontWeight: 800, letterSpacing: "0.2em", margin: 0 };
const brandSub: React.CSSProperties = { color: "#999999", fontSize: "9px", fontWeight: 600, letterSpacing: "0.35em", margin: "4px 0 0 0" };
const hrTop: React.CSSProperties = { borderColor: "#eeeeee", borderTop: "1px solid #eeeeee", borderBottom: "none", margin: "24px 0" };
const hrBottom: React.CSSProperties = { borderColor: "#eeeeee", borderTop: "1px solid #eeeeee", borderBottom: "none", margin: "32px 0 24px 0" };
const statusWrap: React.CSSProperties = { textAlign: "center", marginBottom: "24px" };
const statusBadge: React.CSSProperties = { display: "inline-block", backgroundColor: "#fdf2f2", color: "#CC0000", fontSize: "10px", fontWeight: 700, letterSpacing: "0.25em", padding: "6px 14px", borderRadius: "999px", margin: 0 };
const greeting: React.CSSProperties = { color: "#999999", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", margin: "0 0 8px 0" };
const heading: React.CSSProperties = { color: "#0a0a0a", fontSize: "24px", fontWeight: 700, lineHeight: 1.3, margin: "0 0 12px 0", letterSpacing: "-0.02em" };
const paragraph: React.CSSProperties = { color: "#666666", fontSize: "14px", lineHeight: 1.6, margin: "0 0 24px 0" };
const card: React.CSSProperties = { backgroundColor: "#fafafa", border: "1px solid #eeeeee", padding: "24px", textAlign: "center", margin: "8px 0 24px 0" };
const cardLabel: React.CSSProperties = { color: "#999999", fontSize: "10px", fontWeight: 700, letterSpacing: "0.25em", margin: "0 0 12px 0" };
const cardDate: React.CSSProperties = { color: "#0a0a0a", fontSize: "18px", fontWeight: 700, margin: "0 0 4px 0", textDecoration: "line-through", textDecorationColor: "#CC0000" };
const cardTime: React.CSSProperties = { color: "#0a0a0a", fontSize: "24px", fontWeight: 700, margin: "0 0 8px 0", textDecoration: "line-through", textDecorationColor: "#CC0000" };
const cardService: React.CSSProperties = { color: "#888888", fontSize: "13px", margin: 0, fontWeight: 500 };
const ctaWrap: React.CSSProperties = { textAlign: "center", padding: "8px 0 24px 0" };
const ctaPrimary: React.CSSProperties = { backgroundColor: "#0a0a0a", color: "#ffffff", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", padding: "14px 36px", borderRadius: "0px", textDecoration: "none", display: "inline-block" };
const ctaHint: React.CSSProperties = { color: "#999999", fontSize: "11px", lineHeight: 1.5, margin: "12px 0 0 0" };
const contactBox: React.CSSProperties = { backgroundColor: "#fafafa", border: "1px solid #eeeeee", padding: "16px 20px", textAlign: "center", margin: "0 0 16px 0" };
const contactTitle: React.CSSProperties = { color: "#999999", fontSize: "10px", fontWeight: 700, letterSpacing: "0.25em", margin: "0 0 8px 0" };
const contactText: React.CSSProperties = { color: "#666666", fontSize: "13px", margin: 0 };
const contactLink: React.CSSProperties = { color: "#0a0a0a", textDecoration: "underline", fontWeight: 600 };
const footer: React.CSSProperties = { textAlign: "center", padding: 0 };
const footerStrong: React.CSSProperties = { color: "#0a0a0a", fontSize: "12px", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", margin: "0 0 8px 0" };
const footerLine: React.CSSProperties = { color: "#888888", fontSize: "12px", lineHeight: 1.6, margin: "4px 0" };
const footerSmall: React.CSSProperties = { color: "#bbbbbb", fontSize: "10px", marginTop: "16px", letterSpacing: "0.05em" };