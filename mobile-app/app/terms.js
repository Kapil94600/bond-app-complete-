// ============================================
// Terms & Conditions Screen — MILO
// ============================================

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import AppHeader from '../src/components/common/AppHeader';
import colors from '../src/utils/colors';

const LAST_UPDATED = '2 October 2026';
const CONTACT_EMAIL = 'support@milo.app';
const COMPANY_NAME = 'MILO';
const MIN_AGE = 18;

export default function TermsScreen() {
  const router = useRouter();

  const Section = ({ title, children }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );

  const Paragraph = ({ children }) => (
    <Text style={styles.paragraph}>{children}</Text>
  );

  const Bullet = ({ children }) => (
    <View style={styles.bulletRow}>
      <Text style={styles.bulletDot}>•</Text>
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );

  const Warning = ({ children }) => (
    <View style={styles.warningBox}>
      <Ionicons name="warning" size={16} color={colors.warning} />
      <Text style={styles.warningText}>{children}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <AppHeader title="Terms & Conditions" showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons name="document-text" size={32} color={colors.primary} />
          </View>
          <Text style={styles.title}>Terms & Conditions</Text>
          <Text style={styles.subtitle}>Last updated: {LAST_UPDATED}</Text>
        </View>

        {/* Intro */}
        <View style={styles.introCard}>
          <Ionicons name="information-circle" size={18} color={colors.info} />
          <Text style={styles.introText}>
            Please read these Terms carefully before using {COMPANY_NAME}. By
            creating an account or using the App, you agree to be bound by these
            Terms.
          </Text>
        </View>

        {/* 1. Acceptance */}
        <Section title="1. Acceptance of Terms">
          <Paragraph>
            By downloading, installing, or using the {COMPANY_NAME} mobile
            application (the "App"), you agree to these Terms & Conditions
            ("Terms"). If you do not agree, please do not use the App.
          </Paragraph>
        </Section>

        {/* 2. Eligibility */}
        <Section title="2. Eligibility">
          <Warning>
            You must be at least {MIN_AGE} years old to use this App.
          </Warning>
          <Paragraph>By using the App, you confirm that:</Paragraph>
          <Bullet>You are at least {MIN_AGE} years of age</Bullet>
          <Bullet>You have the legal capacity to enter into this agreement</Bullet>
          <Bullet>You are not barred from using the App under any applicable law</Bullet>
          <Bullet>All information you provide is accurate and truthful</Bullet>
        </Section>

        {/* 3. Account Registration */}
        <Section title="3. Account Registration">
          <Bullet>You must register using a valid mobile phone number</Bullet>
          <Bullet>One account per person is allowed</Bullet>
          <Bullet>You are responsible for maintaining account confidentiality</Bullet>
          <Bullet>You must notify us immediately of any unauthorized use</Bullet>
          <Bullet>We reserve the right to suspend or terminate accounts at our discretion</Bullet>
        </Section>

        {/* 4. Acceptable Use */}
        <Section title="4. Acceptable Use Policy">
          <Paragraph>
            You agree <Text style={styles.bold}>NOT</Text> to:
          </Paragraph>
          <Bullet>Harass, abuse, threaten, or defame other users</Bullet>
          <Bullet>Post obscene, pornographic, or sexually explicit content</Bullet>
          <Bullet>Impersonate another person or entity</Bullet>
          <Bullet>Solicit personal information from minors</Bullet>
          <Bullet>Share your account with others</Bullet>
          <Bullet>Use the App for illegal activities (drugs, trafficking, etc.)</Bullet>
          <Bullet>Send spam, phishing links, or malware</Bullet>
          <Bullet>Attempt to hack, reverse-engineer, or disrupt the App</Bullet>
          <Bullet>Use bots, scripts, or automated tools</Bullet>
          <Bullet>Engage in prostitution, escort services, or trafficking</Bullet>
          <Bullet>Share another person's private information without consent</Bullet>
          <Bullet>Record calls or chats without the other party's consent</Bullet>
        </Section>

        {/* 5. Girls / Service Providers */}
        <Section title="5. Girls / Service Providers">
          <Paragraph>
            Users who register as "Girls" (service providers) agree to:
          </Paragraph>
          <Bullet>Provide accurate information about themselves</Bullet>
          <Bullet>Set reasonable and lawful rates for their services</Bullet>
          <Bullet>Respond to user requests in a respectful manner</Bullet>
          <Bullet>Not engage in any illegal activities</Bullet>
          <Bullet>Comply with all applicable local laws</Bullet>

          <Warning>
            MILO acts only as a platform. We do not employ girls, do not
            guarantee income, and are not responsible for any interactions
            between users.
          </Warning>
        </Section>

        {/* 6. Coins, Payments & Refunds */}
        <Section title="6. Coins, Payments & Refunds">
          <Paragraph>
            <Text style={styles.bold}>Coins:</Text> The App uses a virtual
            currency called "Coins" for chats, calls, gifts, and premium
            features.
          </Paragraph>
          <Bullet>Coins are purchased through Razorpay (UPI, cards, netbanking)</Bullet>
          <Bullet>Coins are non-transferable between accounts</Bullet>
          <Bullet>Coins are non-refundable once purchased</Bullet>
          <Bullet>Unused coins expire if the account is deleted</Bullet>

          <Paragraph>
            <Text style={styles.bold}>Pricing:</Text> Coin packages and prices
            are subject to change without notice.
          </Paragraph>

          <Warning>
            Coins have no monetary value outside the App and cannot be exchanged
            for cash.
          </Warning>
        </Section>

        {/* 7. Withdrawals (Girls Only) */}
        <Section title="7. Withdrawals (For Girls)">
          <Bullet>Girls can withdraw earnings to their bank/UPI account</Bullet>
          <Bullet>Minimum withdrawal amount: ₹500</Bullet>
          <Bullet>Processing time: 3-7 business days</Bullet>
          <Bullet>KYC verification may be required</Bullet>
          <Bullet>We reserve the right to hold payments for suspicious activity</Bullet>
          <Bullet>Taxes are the responsibility of the earner</Bullet>
        </Section>

        {/* 8. Chats & Calls */}
        <Section title="8. Chats & Calls">
          <Bullet>All chats and calls are subject to monitoring for safety</Bullet>
          <Bullet>We may record metadata (time, duration, participants)</Bullet>
          <Bullet>Inappropriate content may lead to immediate ban</Bullet>
          <Bullet>We do not guarantee call quality (depends on internet)</Bullet>
          <Bullet>Coin deductions happen in real-time during calls</Bullet>
        </Section>

        {/* 9. User Content */}
        <Section title="9. User Content">
          <Paragraph>
            You are solely responsible for content you upload (photos, messages,
            etc.).
          </Paragraph>
          <Bullet>You retain ownership of your content</Bullet>
          <Bullet>You grant MILO a license to display your content in the App</Bullet>
          <Bullet>We may remove content that violates these Terms</Bullet>
          <Bullet>You must not upload copyrighted material without permission</Bullet>
        </Section>

        {/* 10. Intellectual Property */}
        <Section title="10. Intellectual Property">
          <Paragraph>
            All App content (logos, design, code) is owned by {COMPANY_NAME} and
            protected by copyright laws. You may not copy, modify, or distribute
            it without permission.
          </Paragraph>
        </Section>

        {/* 11. Termination */}
        <Section title="11. Account Termination">
          <Paragraph>
            We may suspend or terminate your account without notice if you:
          </Paragraph>
          <Bullet>Violate these Terms</Bullet>
          <Bullet>Engage in fraudulent or illegal activity</Bullet>
          <Bullet>Harass other users</Bullet>
          <Bullet>Fail to pay for services</Bullet>

          <Paragraph>
            You can delete your account anytime from Settings → Delete Account.
            Unused coins will be forfeited.
          </Paragraph>
        </Section>

        {/* 12. Disclaimers */}
        <Section title="12. Disclaimers">
          <Bullet>The App is provided "AS IS" without warranties</Bullet>
          <Bullet>We do not guarantee uninterrupted service</Bullet>
          <Bullet>We are not responsible for user interactions</Bullet>
          <Bullet>We do not verify user identities beyond OTP</Bullet>
          <Bullet>Use the App at your own risk</Bullet>
        </Section>

        {/* 13. Limitation of Liability */}
        <Section title="13. Limitation of Liability">
          <Paragraph>
            To the maximum extent permitted by law, {COMPANY_NAME} shall not be
            liable for any indirect, incidental, or consequential damages
            arising from your use of the App.
          </Paragraph>
        </Section>

        {/* 14. Governing Law */}
        <Section title="14. Governing Law">
          <Paragraph>
            These Terms are governed by the laws of India. Any disputes shall be
            subject to the exclusive jurisdiction of courts in [Your City],
            India.
          </Paragraph>
        </Section>

        {/* 15. Changes */}
        <Section title="15. Changes to Terms">
          <Paragraph>
            We may update these Terms at any time. Continued use of the App
            after changes means you accept the new Terms.
          </Paragraph>
        </Section>

        {/* 16. Contact */}
        <Section title="16. Contact Us">
          <Paragraph>
            For questions about these Terms, contact us at:
          </Paragraph>

          <TouchableOpacity
            onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)}
            style={styles.contactBtn}
            activeOpacity={0.8}
          >
            <Ionicons name="mail-outline" size={18} color={colors.primary} />
            <Text style={styles.contactEmail}>{CONTACT_EMAIL}</Text>
          </TouchableOpacity>
        </Section>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            © {new Date().getFullYear()} {COMPANY_NAME}. All rights reserved.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },

  header: { alignItems: 'center', marginBottom: 24 },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textLight,
    fontWeight: '600',
  },

  introCard: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    backgroundColor: colors.infoBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.info + '30',
    marginBottom: 24,
  },
  introText: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
    fontWeight: '500',
  },

  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 10,
    letterSpacing: -0.2,
  },
  sectionBody: { gap: 8 },
  paragraph: {
    fontSize: 13.5,
    color: colors.textSecondary,
    lineHeight: 21,
    fontWeight: '500',
  },
  bold: { fontWeight: '800', color: colors.text },

  bulletRow: { flexDirection: 'row', gap: 8, paddingLeft: 4 },
  bulletDot: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '900',
    lineHeight: 20,
  },
  bulletText: {
    flex: 1,
    fontSize: 13.5,
    color: colors.textSecondary,
    lineHeight: 20,
    fontWeight: '500',
  },

  warningBox: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    backgroundColor: colors.warningBg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.warning + '40',
    marginTop: 8,
    marginBottom: 4,
  },
  warningText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.textSecondary,
    lineHeight: 18,
    fontWeight: '600',
  },

  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.primaryBg,
    borderRadius: 12,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  contactEmail: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },

  footer: {
    alignItems: 'center',
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  footerText: {
    fontSize: 11,
    color: colors.textLight,
    fontWeight: '500',
  },
});