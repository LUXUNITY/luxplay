import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Text, Link } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'
const WinnerEmail = ({ parentName, sessionDate, friendCode }: { parentName: string; sessionDate: string; friendCode: string }) => <Html lang="en"><Head /><Preview>You won a family Winter Wonderland at LuxPlay!</Preview><Body><Container>
  <Heading>You’ve won Christmas magic at LuxPlay!</Heading>
  <Text>Hi {parentName}, congratulations! Your family has won four children’s Winter Wonderland tickets plus two adults on {sessionDate}, 3–7pm.</Text>
  <Text>Unlimited soft play and selected-machine arcade play, four gifts, four hot meals and fruit drinks, plus the treasure hunt, best-dressed competition and photo spot. Your four QR tickets arrive in a separate email.</Text>
  <Heading>Refer one friend — they get 50% off!</Heading>
  <Text>Only you, our winning family, can refer one friend. Give them this code: {friendCode}</Text>
  <Link href={`https://luxplay.uk/christmas?friend=${encodeURIComponent(friendCode)}#winter-book`}>Share this half-price booking link with your friend</Link>
  <Text>The code gives your referred friend 50% off their entire original individual-child-ticket total for one booking of 1–4 children, with two adults free. It cannot be combined with family-package savings or other offers. No self-referrals. Valid for one available date from 19–23 December 2026.</Text>
  <Text>Questions? Email luxplayuk@gmail.com. We can’t wait to welcome you! The LuxPlay team</Text>
</Container></Body></Html>
export const template = { component: WinnerEmail, subject: 'You won! Your LuxPlay Winter Wonderland prize & friend code', displayName: 'Winter giveaway winner' } satisfies TemplateEntry
