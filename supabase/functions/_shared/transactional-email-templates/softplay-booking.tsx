/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Img, Preview, Text, Section, Hr,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "LuxPlay"

interface SoftPlayBookingProps {
  childCount?: number
  parentName?: string
  sessionTime?: string
  sessionDate?: string
  bookingCode?: string
  bookingCodes?: string[]
  totalAmount?: string
}

const SoftPlayBookingEmail = ({ childCount, parentName, sessionTime, sessionDate, bookingCode, bookingCodes, totalAmount }: SoftPlayBookingProps) => {
  const count = childCount ?? (bookingCodes ? bookingCodes.length : 1)
  const isWinter = (sessionTime || '').includes('Winter Wonderland')
  const isWinterFamily = isWinter && (sessionTime || '').startsWith('3PM')
  const isHalloween = (sessionTime || '').includes('Halloween')
  const name = (parentName || '').replace(/^\[[^\]]+\]\s*/, '')
  const codes = bookingCodes && bookingCodes.length > 0
    ? bookingCodes
    : (bookingCode ? [bookingCode] : [])
  return (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your LuxPlay soft play booking is confirmed! 🎉</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={logo}>🎮 LUXPLAY</Text>

        <Heading style={h1}>
          Booking Confirmed!
        </Heading>

        <Text style={text}>
          {name ? `Hi ${name}, ` : ''}
          {isWinterFamily
            ? `your ${count} Winter Wonderland child ticket${count > 1 ? 's are' : ' is'} confirmed, with two adults free per booking. Every child receives selected-machine unlimited arcade play, unlimited soft play, their own gift, hot meal and fruit drink, plus all Winter Wonderland activities!`
            : isWinter
            ? `your ${count} Winter Wonderland ticket${count > 1 ? 's are' : ' is'} confirmed. Your original ticket terms are unchanged.`
            : isHalloween
            ? `your ${count} ticket${count > 1 ? 's are' : ' is'} booked for the Halloween Spooktacular! 🎃 Unlimited free play arcade + spooky soft play, 4PM–9PM. Fancy dress is a must — no costume, no entry!`
            : count > 1
            ? `your ${count} children are booked in for soft play!`
            : 'your child is booked in for soft play!'}
        </Text>

        <Section style={detailsBox}>
          <Text style={detailLabel}>{isHalloween || isWinter ? 'NUMBER OF TICKETS' : 'NUMBER OF CHILDREN'}</Text>
          <Text style={detailValue}>{count}</Text>
        </Section>

        <Section style={detailsBox}>
          <Text style={detailLabel}>SESSION</Text>
          <Text style={detailValue}>{sessionTime || 'TBC'} — {sessionDate || 'Opening Day'}</Text>
        </Section>

        {codes.length > 0 ? codes.map((c, i) => (
          <Section key={c} style={codeBox}>
            <Text style={codeLabel}>
              {codes.length > 1 ? `${isHalloween || isWinter ? 'TICKET' : 'CHILD'} ${i + 1} — SCAN AT THE DOOR` : 'SCAN AT THE DOOR'}
            </Text>
            <Img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=10&data=${encodeURIComponent(c)}`}
              width="180"
              height="180"
              alt={`QR code for booking ${c}`}
              style={qrImg}
            />
            <Text style={codeText}>{c}</Text>
          </Section>
        )) : (
          <Section style={codeBox}>
            <Text style={codeLabel}>YOUR BOOKING CODE</Text>
            <Text style={codeText}>SP-XXX-XXX</Text>
          </Section>
        )}

        {totalAmount ? <Text style={text}><strong>Total paid:</strong> {totalAmount}</Text> : null}

        <Text style={text}>
          Just show this email at the LuxPlay soft play entrance — we'll scan the QR code above.
          The code underneath works too if our scanner is busy.
        </Text>

        <Hr style={hr} />

        <Text style={smallText}>📍 Unit 7, Sovereign Centre, Boscombe, Bournemouth, BH1 4SX</Text>
        <Text style={smallText}>{isWinter ? '75 child places per Winter Wonderland date' : isHalloween ? '100 child places per Halloween night' : 'Max 40 children per session'}</Text>

        <Hr style={hr} />

        <Text style={footer}>
          Save this email — you'll need the booking code when you arrive. See you at LuxPlay!
        </Text>

        <Text style={footerBrand}>The {SITE_NAME} Team</Text>
      </Container>
    </Body>
  </Html>
  )
}

export const template = {
  component: SoftPlayBookingEmail,
  subject: (data: Record<string, any>) => {
    const c = data.childCount ?? (Array.isArray(data.bookingCodes) ? data.bookingCodes.length : 1)
    if ((data.sessionTime || '').includes('Winter Wonderland')) return `Winter Wonderland Tickets Confirmed — ${c} ${c === 1 ? 'child' : 'children'}`
    return `Soft Play Booking Confirmed — ${c} ${c === 1 ? 'child' : 'children'}`
  },
  displayName: 'Soft play booking',
  previewData: {
    childCount: 2,
    parentName: 'Sarah',
    sessionTime: '2:00 PM',
    sessionDate: 'Saturday 30th May 2026',
    bookingCode: 'SP-AB3-K7M',
    bookingCodes: ['SP-AB3-K7M', 'SP-HL9-P2Q'],
    totalAmount: '£8.00',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Montserrat', Arial, sans-serif" }
const container = { padding: '30px 25px', maxWidth: '500px', margin: '0 auto' }
const logo = { fontSize: '18px', fontWeight: '800' as const, letterSpacing: '4px', color: '#00eeff', textAlign: 'center' as const, margin: '0 0 25px' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#070710', margin: '0 0 15px', textAlign: 'center' as const }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const detailsBox = { backgroundColor: '#f0fafe', borderRadius: '4px', padding: '16px', textAlign: 'center' as const, margin: '0 0 16px' }
const detailLabel = { fontSize: '10px', letterSpacing: '3px', color: '#888888', margin: '0 0 4px', fontWeight: '600' as const }
const detailValue = { fontSize: '16px', fontWeight: '700' as const, color: '#070710', margin: '0' }
const codeBox = { backgroundColor: '#070710', borderRadius: '4px', padding: '24px', textAlign: 'center' as const, margin: '0 0 24px' }
const codeLabel = { fontSize: '10px', letterSpacing: '3px', color: '#888888', margin: '0 0 8px', fontWeight: '600' as const }
const codeText = { fontSize: '28px', fontWeight: '800' as const, letterSpacing: '4px', color: '#00eeff', margin: '0' }
const qrImg = { display: 'block', margin: '0 auto 12px', backgroundColor: '#ffffff', borderRadius: '4px' }
const hr = { borderColor: '#eeeeee', margin: '20px 0' }
const smallText = { fontSize: '13px', color: '#777777', lineHeight: '1.4', margin: '0 0 4px' }
const footer = { fontSize: '13px', color: '#999999', margin: '20px 0 4px', lineHeight: '1.5' }
const footerBrand = { fontSize: '12px', color: '#999999', margin: '0' }
