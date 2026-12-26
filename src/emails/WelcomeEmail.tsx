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

type WelcomeEmailProps = {
  firstName: string;
};

export function WelcomeEmail({ firstName }: WelcomeEmailProps) {
  return (
    <Html lang="sr">
      <Head />
      <Preview>Dobrodošli u Briksi, {firstName}!</Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={brand}>
            <Text style={brandText}>BRIKSI</Text>
            <Text style={brandSub}>BARBERSHOP</Text>
          </Section>

          <Hr style={hrTop} />

          <Section style={content}>
            <Text style={greeting}>Zdravo, {firstName}.</Text>
            <Text style={heading}>Dobrodošli u Briksi.</Text>
            <Text style={paragraph}>
              Vaš nalog je aktivan. Možete odmah da zakažete svoj prvi termin kod nas.
            </Text>
            <Text style={paragraph}>
              Sve buduće rezervacije, izmene profila i istoriju termina ćete videti u sekciji <strong>Profil</strong>.
            </Text>

            <Section style={ctaWrap}>
              <Button style={ctaPrimary} href="https://booking.briksi.rs/zakazi">
                Zakažite termin
              </Button>
            </Section>
          </Section>

          <Hr style={hrBottom} />

          <Section style={footer}>
            <Text style={footerStrong}>Briksi Barbershop</Text>
            <Text style={footerLine}>Bačka 25, Zemun · 11080 Beograd</Text>
            <Text style={footerLine}>
              {" "}
              <a href="mailto:office@briksi.rs" style={footerLink}>office@briksi.rs</a>
            </Text>
            <Text style={footerSmall}>
              Ovo je automatska poruka. Molimo ne odgovarajte na nju.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export default WelcomeEmail;

const body: React.CSSProperties = { backgroundColor: "#f5f5f5", fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', margin: 0, padding: "32px 0" };
const container: React.CSSProperties = { maxWidth: "560px", margin: "0 auto", backgroundColor: "#ffffff", padding: "40px 32px" };
const brand: React.CSSProperties = { textAlign: "center", paddingBottom: "8px" };
const brandText: React.CSSProperties = { color: "#0a0a0a", fontSize: "24px", fontWeight: 800, letterSpacing: "0.2em", margin: 0 };
const brandSub: React.CSSProperties = { color: "#999999", fontSize: "9px", fontWeight: 600, letterSpacing: "0.35em", margin: "4px 0 0 0" };
const hrTop: React.CSSProperties = { borderColor: "#eeeeee", borderTop: "1px solid #eeeeee", borderBottom: "none", margin: "24px 0 32px 0" };
const hrBottom: React.CSSProperties = { borderColor: "#eeeeee", borderTop: "1px solid #eeeeee", borderBottom: "none", margin: "32px 0 24px 0" };
const content: React.CSSProperties = { padding: 0 };
const greeting: React.CSSProperties = { color: "#999999", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", margin: "0 0 12px 0" };
const heading: React.CSSProperties = { color: "#0a0a0a", fontSize: "28px", fontWeight: 700, lineHeight: 1.2, margin: "0 0 24px 0", letterSpacing: "-0.02em" };
const paragraph: React.CSSProperties = { color: "#555555", fontSize: "15px", lineHeight: 1.7, margin: "0 0 16px 0" };
const ctaWrap: React.CSSProperties = { textAlign: "center", padding: "16px 0 8px 0" };
const ctaPrimary: React.CSSProperties = { backgroundColor: "#0a0a0a", color: "#ffffff", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", padding: "14px 36px", borderRadius: "0px", textDecoration: "none", display: "inline-block" };
const footer: React.CSSProperties = { textAlign: "center", padding: 0 };
const footerStrong: React.CSSProperties = { color: "#0a0a0a", fontSize: "12px", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", margin: "0 0 8px 0" };
const footerLine: React.CSSProperties = { color: "#888888", fontSize: "12px", lineHeight: 1.6, margin: "4px 0" };
const footerLink: React.CSSProperties = { color: "#0a0a0a", textDecoration: "underline", fontWeight: 600 };
const footerSmall: React.CSSProperties = { color: "#bbbbbb", fontSize: "10px", marginTop: "16px", letterSpacing: "0.05em" };