import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  FileText,
  Store,
  Gem,
  Palette,
  RefreshCw,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Instagram,
} from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import SectionReveal from '../components/ui/SectionReveal';
import {
  SHOWROOM_PHONE,
  SHOWROOM_EMAIL,
  INSTAGRAM_LINK,
  buildWhatsAppUrl,
} from '../utils/whatsapp';
import styles from './PoliciesPage.module.css';

const STORE_ADDRESS = 'LGF B-334, Mahanagar, near Classic Chauraha, Lucknow';
const STORE_HOURS = '11:00 AM – 8:30 PM';

const POLICY_SECTIONS = [
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms & Conditions' },
  { id: 'store', label: 'Store Policies' },
  { id: 'certification', label: 'Diamond Certification' },
  { id: 'customisation', label: 'Customisation' },
  { id: 'exchange', label: 'Exchange & Refund' },
  { id: 'care', label: 'Jewellery Care' },
  { id: 'contact', label: 'Contact & Support' },
];

const DIAMOND_CARE_TIPS = [
  {
    title: 'Clean Regularly',
    desc: 'Gently clean your diamond jewellery with lukewarm water and a few drops of mild liquid soap.',
  },
  {
    title: 'Use a Soft Brush',
    desc: 'Use a soft-bristled toothbrush to gently remove dirt and oil accumulated around the diamonds.',
  },
  {
    title: 'Avoid Chemicals',
    desc: 'Keep your jewellery away from perfumes, hairsprays, sanitizers, detergents and harsh cleaning products.',
  },
  {
    title: 'Last On, First Off',
    desc: 'Wear your diamond jewellery after applying makeup, perfume and skincare products. Remove it first when getting home.',
  },
  {
    title: 'Store Separately',
    desc: 'Keep each jewellery piece in a separate soft pouch or jewellery box to prevent scratches.',
  },
  {
    title: 'Avoid Wearing During Workouts',
    desc: 'Sweat, lotions and accidental knocks can affect the appearance and setting of your jewellery.',
  },
  {
    title: 'Get Professional Cleaning',
    desc: 'Have your jewellery professionally cleaned and its settings checked periodically.',
  },
  {
    title: "Don't Use Harsh Home Remedies",
    desc: 'Avoid toothpaste, baking soda and abrasive cleaners, as they can damage the metal or certain gemstones.',
  },
  {
    title: 'Wipe After Every Wear',
    desc: 'Use a clean, lint-free microfibre cloth to remove fingerprints and surface oils.',
  },
  {
    title: 'Check the Settings',
    desc: 'Periodically check for loose prongs or stones to avoid accidental damage or loss.',
  },
];

export default function PoliciesPage() {
  useDocumentTitle('Policies & Guidelines · Carats by Grace');

  const directWhatsAppUrl = buildWhatsAppUrl({
    type: 'general',
    customMessage: 'Hello Carats by Grace! I would like assistance regarding your store policies.',
  });

  return (
    <main className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.container}>
          <SectionReveal direction="up" distance={24}>
            <p className={styles.eyebrow}>
              <ShieldCheck size={14} aria-hidden="true" />
              <span>CARATS BY GRACE · TRANSPARENCY &amp; TRUST</span>
            </p>
            <h1 className={styles.title}>Website Policies &amp; Guidelines</h1>
            <p className={styles.lede}>
              Everything you need to know about privacy, showroom purchases, IGI diamond
              certification, customisation, 7-day exchanges, and diamond care.
            </p>
          </SectionReveal>

          <SectionReveal direction="up" distance={16} delay={80}>
            <nav className={styles.jumpNav} aria-label="Policy sections">
              {POLICY_SECTIONS.map((item) => (
                <a key={item.id} href={`#${item.id}`} className={styles.jumpPill}>
                  {item.label}
                </a>
              ))}
            </nav>
          </SectionReveal>
        </div>
      </section>

      <div className={styles.container}>
        <div className={styles.stack}>
          {/* 1. Privacy Policy */}
          <SectionReveal id="privacy" direction="up" distance={28} className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardNum}>01</span>
              <div className={styles.cardTitleWrap}>
                <h2 className={styles.cardTitle}>Privacy Policy</h2>
              </div>
              <ShieldCheck size={20} className={styles.cardIcon} aria-hidden="true" />
            </div>
            <p className={styles.body}>
              At Carats by Grace, we value your privacy and are committed to protecting your
              personal information. This Privacy Policy explains how we collect, use, store and
              protect information when you visit our website or contact us.
            </p>

            <div className={styles.subGrid}>
              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Information We Collect</h3>
                <ul className={styles.list}>
                  <li>Name and contact details.</li>
                  <li>Phone number and email address.</li>
                  <li>Information submitted through enquiry forms.</li>
                  <li>Jewellery preferences and customisation requirements.</li>
                  <li>Information shared through WhatsApp or other communication channels.</li>
                  <li>Website usage data, cookies and browsing information.</li>
                </ul>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>How We Use Your Information</h3>
                <ul className={styles.list}>
                  <li>Respond to product and jewellery enquiries.</li>
                  <li>Share collection details, pricing and availability.</li>
                  <li>Assist with showroom visits and inquiries.</li>
                  <li>Provide updates regarding customised jewellery.</li>
                  <li>Improve our website and customer experience.</li>
                  <li>Send promotional communication, where permitted and consented to.</li>
                </ul>
              </div>
            </div>

            <div className={styles.subBlock}>
              <h3 className={styles.subHeading}>Information Sharing, Security &amp; Cookies</h3>
              <p className={styles.body}>
                Carats by Grace does not sell or rent personal information to third parties.
                Information may be shared with authorised service providers when necessary to
                operate our website, respond to enquiries or provide customer support. We take
                reasonable measures to protect your personal information against unauthorised
                access, misuse, disclosure or alteration, and use cookies and similar technologies
                to improve browsing experience and understand website traffic.
              </p>
              <p className={styles.body}>
                You may request access to, correction or deletion of your personal information,
                subject to applicable legal requirements. For privacy-related concerns, contact us
                at <strong>{SHOWROOM_EMAIL}</strong> or <strong>{SHOWROOM_PHONE}</strong>.
              </p>
            </div>
          </SectionReveal>

          {/* 2. Terms & Conditions */}
          <SectionReveal id="terms" direction="up" distance={28} className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardNum}>02</span>
              <div className={styles.cardTitleWrap}>
                <h2 className={styles.cardTitle}>Terms &amp; Conditions</h2>
              </div>
              <FileText size={20} className={styles.cardIcon} aria-hidden="true" />
            </div>
            <p className={styles.body}>
              Welcome to the official website of Carats by Grace. By accessing or using this
              website, you agree to the following Terms &amp; Conditions.
            </p>

            <div className={styles.subBlock}>
              <h3 className={styles.subHeading}>Website Purpose</h3>
              <p className={styles.body}>
                This website is designed to showcase our jewellery collections, brand information
                and services. It allows visitors to submit enquiries, connect with our team
                through WhatsApp and explore our showroom. This website does not currently
                facilitate direct online purchases or online transactions.
              </p>
            </div>

            <div className={styles.subBlock}>
              <h3 className={styles.subHeading}>Product Information</h3>
              <p className={styles.body}>
                We make reasonable efforts to ensure that product descriptions, images and
                jewellery details are accurate. However:
              </p>
              <ul className={styles.list}>
                <li>Actual jewellery may vary slightly in appearance due to photography, lighting and screen settings.</li>
                <li>Product availability and pricing are subject to confirmation.</li>
                <li>Displayed designs may be customised or made to order.</li>
                <li>All product details should be confirmed with our team before purchase.</li>
              </ul>
            </div>

            <div className={styles.subGrid}>
              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Intellectual Property</h3>
                <p className={styles.body}>
                  All website content, including photographs, product images, graphics, logos,
                  text, designs and branding elements, belongs to Carats by Grace or its respective
                  licensors. Reproduction, distribution or commercial use without prior written
                  permission is prohibited.
                </p>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>External Links &amp; Limitation of Liability</h3>
                <p className={styles.body}>
                  Our website may contain links to third-party platforms, including WhatsApp and
                  social media. Carats by Grace is not responsible for the privacy practices or
                  content of external websites, nor for temporary website interruptions, technical
                  errors or inaccuracies arising from third-party services, to the extent permitted
                  by applicable law.
                </p>
              </div>
            </div>

            <div className={styles.subBlock}>
              <h3 className={styles.subHeading}>Governing Law</h3>
              <p className={styles.body}>
                These Terms &amp; Conditions shall be governed by the laws of India. Any disputes
                shall be subject to the jurisdiction of the competent courts in Lucknow, Uttar
                Pradesh.
              </p>
            </div>
          </SectionReveal>

          {/* 3. Store Policies */}
          <SectionReveal id="store" direction="up" distance={28} className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardNum}>03</span>
              <div className={styles.cardTitleWrap}>
                <h2 className={styles.cardTitle}>Store Policies</h2>
              </div>
              <Store size={20} className={styles.cardIcon} aria-hidden="true" />
            </div>
            <p className={styles.body}>
              At Carats by Grace, every jewellery purchase is intended to be a thoughtful and
              transparent experience. Our store policies are designed to ensure clarity and
              confidence throughout your shopping journey.
            </p>

            <div className={styles.subGrid}>
              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Product Inspection &amp; Availability</h3>
                <p className={styles.body}>
                  Customers are encouraged to carefully inspect their selected jewellery, including
                  its design, specifications, diamond details and applicable certification, before
                  completing a purchase. Jewellery displayed on our website or social media may not
                  always be available in the showroom; availability should be confirmed with our
                  team.
                </p>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Billing &amp; Payments</h3>
                <p className={styles.body}>
                  All purchases made at our showroom will be accompanied by an appropriate invoice.
                  Accepted payment methods include Cash, UPI, Bank Transfer, and Card.
                </p>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Customised Orders &amp; Pricing</h3>
                <p className={styles.body}>
                  Customised jewellery orders will be processed after design approval and payment of
                  the agreed advance amount. Product prices may vary depending on diamond
                  specifications, metal weight, design and customisation requirements. Final
                  pricing will be communicated and confirmed before purchase.
                </p>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Collection, Delivery &amp; Assistance</h3>
                <p className={styles.body}>
                  Customers may collect their jewellery from our showroom or opt for an approved
                  delivery arrangement, subject to mutually agreed terms. For assistance regarding
                  purchases, billing or product information, please contact our showroom team.
                </p>
              </div>
            </div>
          </SectionReveal>

          {/* 4. Diamond Authenticity & Certification Policy */}
          <SectionReveal id="certification" direction="up" distance={28} className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardNum}>04</span>
              <div className={styles.cardTitleWrap}>
                <h2 className={styles.cardTitle}>Diamond Authenticity &amp; Certification Policy</h2>
              </div>
              <Gem size={20} className={styles.cardIcon} aria-hidden="true" />
            </div>
            <p className={styles.body}>
              At Carats by Grace, we believe that true brilliance begins with transparency. Every
              diamond deserves to be understood, appreciated and presented with complete clarity.
            </p>

            <div className={styles.subGrid}>
              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>About Grown Diamonds</h3>
                <p className={styles.body}>
                  Grown diamonds possess the same fundamental chemical, physical and optical
                  properties as natural diamonds. They are created using advanced technological
                  processes rather than being formed naturally beneath the earth. Grown diamonds
                  should not be confused with diamond simulants such as cubic zirconia or
                  moissanite.
                </p>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Diamond Certification</h3>
                <p className={styles.body}>
                  Applicable diamonds may be accompanied by certification from recognised
                  gemological laboratories, including IGI (International Gemological Institute).
                  Certification details, where applicable, will be shared with customers at the
                  time of purchase.
                </p>
              </div>
            </div>

            <div className={styles.subBlock}>
              <h3 className={styles.subHeading}>Understanding the 4Cs &amp; Transparency</h3>
              <ul className={styles.list}>
                <li><strong>Cut:</strong> Determines how effectively a diamond reflects light.</li>
                <li><strong>Colour:</strong> Indicates the degree of colourlessness.</li>
                <li><strong>Clarity:</strong> Refers to the presence of internal inclusions and external blemishes.</li>
                <li><strong>Carat:</strong> Represents the diamond&apos;s weight.</li>
              </ul>
              <p className={styles.body}>
                Carats by Grace is committed to providing clear information about the nature,
                specifications and certification of its diamonds. Customers are encouraged to review
                the applicable diamond certificate and product specifications before purchase.
              </p>
            </div>
          </SectionReveal>

          {/* 5. Customisation Policy */}
          <SectionReveal id="customisation" direction="up" distance={28} className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardNum}>05</span>
              <div className={styles.cardTitleWrap}>
                <h2 className={styles.cardTitle}>Customisation Policy</h2>
              </div>
              <Palette size={20} className={styles.cardIcon} aria-hidden="true" />
            </div>
            <p className={styles.body}>
              At Carats by Grace, we believe jewellery should feel personal. Our customisation
              service allows customers to explore designs that reflect their individual taste, style
              and story.
            </p>

            <div className={styles.subGrid}>
              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Design Consultation &amp; Approval</h3>
                <p className={styles.body}>
                  Customers may discuss their preferred designs, diamond specifications, metal
                  choices and other customisation requirements with our team. Jewellery can be
                  customised in <strong>14K and 18K</strong> BIS-hallmarked gold (Yellow, White or
                  Rose Gold). The final design, specifications and estimated pricing will be shared
                  with the customer for approval before production begins.
                </p>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Advance Payment &amp; Production Timeline</h3>
                <p className={styles.body}>
                  Customised orders require an agreed advance payment before production begins. The
                  estimated production timeline will be communicated at the time of order
                  confirmation and may vary depending on design complexity, material availability
                  and customisation requirements.
                </p>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Modifications &amp; Cancellation</h3>
                <p className={styles.body}>
                  Any changes requested after final design approval may affect the production
                  timeline and overall cost. Customised orders may not be eligible for cancellation
                  or refunds once production has commenced, subject to applicable consumer
                  protection laws and the terms communicated at the time of booking.
                </p>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Final Product</h3>
                <p className={styles.body}>
                  Slight variations in handmade or customised jewellery may occur due to
                  craftsmanship and material characteristics.
                </p>
              </div>
            </div>
          </SectionReveal>

          {/* 6. Exchange & Refund Policy */}
          <SectionReveal id="exchange" direction="up" distance={28} className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardNum}>06</span>
              <div className={styles.cardTitleWrap}>
                <h2 className={styles.cardTitle}>Exchange &amp; Refund Policy</h2>
              </div>
              <RefreshCw size={20} className={styles.cardIcon} aria-hidden="true" />
            </div>
            <p className={styles.body}>
              At Carats by Grace, we aim to ensure complete transparency and customer satisfaction
              with every purchase. The following policy applies to jewellery purchased directly from
              our showroom.
            </p>

            <div className={styles.subGrid}>
              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Exchange Policy</h3>
                <p className={styles.body}>
                  Exchange requests may be considered subject to the following conditions:
                </p>
                <ul className={styles.list}>
                  <li>Original purchase invoice must be presented.</li>
                  <li>Jewellery must be returned in its original condition.</li>
                  <li>Original certification and packaging, where applicable, must accompany the product.</li>
                  <li>Exchange requests must be made within <strong>7 days</strong> from the purchase date.</li>
                  <li>Any applicable deductions or exchange charges will be communicated before processing.</li>
                </ul>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Refund Policy &amp; Customised Jewellery</h3>
                <ul className={styles.list}>
                  <li><strong>7 Days Refund Policy:</strong> Eligible refund requests must be initiated within <strong>7 days</strong> from the purchase or delivery date, in accordance with agreed purchase terms and applicable consumer protection laws.</li>
                  <li><strong>Online Buyers Pickup Token:</strong> For online buyers requesting a return or refund pickup, a nominal token amount of <strong>₹1,500 – ₹2,000</strong> needs to be paid towards insured pickup arrangements.</li>
                  <li>Refund eligibility, applicable deductions and processing timelines will be communicated to the customer prior to processing.</li>
                  <li>Custom-made, personalised or specially commissioned jewellery may be subject to different exchange and refund conditions, which will be disclosed before order confirmation.</li>
                </ul>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Damaged or Defective Products</h3>
                <p className={styles.body}>
                  If a customer identifies a manufacturing defect or receives a product different
                  from the agreed specifications, they should contact us within{' '}
                  <strong>7 days</strong> of purchase. Each concern will be reviewed individually.
                </p>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Non-Eligible Conditions</h3>
                <p className={styles.body}>
                  Products showing signs of misuse, accidental damage, unauthorised alterations or
                  third-party repairs may not qualify for exchange or refund, subject to applicable
                  law. For exchange or refund assistance, reach us at{' '}
                  <strong>{SHOWROOM_EMAIL}</strong> or <strong>{SHOWROOM_PHONE}</strong>.
                </p>
              </div>

              <div id="buyback" className={styles.subBlock}>
                <h3 className={styles.subHeading}>Buyback Policy — YOUR DIAMONDS. YOUR VALUE.</h3>
                <ul className={styles.list}>
                  <li>Get <strong>85% Buyback Value</strong> on Diamonds at prevailing market rates.</li>
                  <li>Get <strong>100% Value</strong> on Gold at prevailing gold rates.</li>
                </ul>
                <p className={styles.body}>
                  <em>*Excluding Making Charges &amp; GST.</em>
                </p>
              </div>
            </div>
          </SectionReveal>

          {/* 7. Jewellery Care & Maintenance Policy */}
          <SectionReveal id="care" direction="up" distance={28} className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardNum}>07</span>
              <div className={styles.cardTitleWrap}>
                <h2 className={styles.cardTitle}>Jewellery Care &amp; Maintenance Policy</h2>
              </div>
              <Sparkles size={20} className={styles.cardIcon} aria-hidden="true" />
            </div>
            <p className={styles.body}>
              Fine jewellery deserves thoughtful care. To preserve the beauty and brilliance of your
              Carats by Grace jewellery, we recommend following these guidelines.
            </p>

            <div className={styles.subBlock}>
              <h3 className={styles.subHeading}>Everyday Care</h3>
              <ul className={styles.list}>
                <li>Handle delicate jewellery with care.</li>
              </ul>
            </div>

            <div className={styles.careGuide}>
              <h3 className={styles.careGuideTitle}>
                How to Maintain the Sparkle of Your Diamonds
              </h3>
              <p className={styles.careGuideLead}>
                Whether it&apos;s your everyday diamond ring, solitaire necklace or favourite
                bracelet, follow these tips to keep your diamonds sparkling like new.
              </p>

              <ol className={styles.careList}>
                {DIAMOND_CARE_TIPS.map((tip, idx) => (
                  <li key={tip.title} className={styles.careItem}>
                    <span className={styles.careNum}>{String(idx + 1).padStart(2, '0')}</span>
                    <div>
                      <strong className={styles.careItemTitle}>{tip.title}:</strong>{' '}
                      <span className={styles.careItemDesc}>{tip.desc}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className={styles.subGrid}>
              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Periodic Inspection</h3>
                <p className={styles.body}>
                  We recommend periodic professional inspection to check the settings, prongs and
                  overall condition of your jewellery.
                </p>
              </div>

              <div className={styles.subBlock}>
                <h3 className={styles.subHeading}>Maintenance &amp; Repairs</h3>
                <p className={styles.body}>
                  <strong>Free cleaning service available at our offline store.</strong> Polishing,
                  resizing and repair services may also be available subject to product condition
                  and service terms. Please contact our team to understand service availability.
                </p>
              </div>
            </div>

            <div className={styles.careClosing}>
              <p>
                Diamonds don&apos;t lose their sparkle easily, but everyday oils, dust and product
                residue can make them appear dull. A little care goes a long way in keeping your
                diamonds brilliant!
              </p>
              <p className={styles.careSignoff}>
                Carats by Grace – Keep your diamonds shining, always.
              </p>
            </div>
          </SectionReveal>

          {/* 8. Contact & Customer Support */}
          <SectionReveal id="contact" direction="up" distance={28} className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardNum}>08</span>
              <div className={styles.cardTitleWrap}>
                <h2 className={styles.cardTitle}>Contact &amp; Customer Support</h2>
              </div>
              <Phone size={20} className={styles.cardIcon} aria-hidden="true" />
            </div>
            <p className={styles.body}>
              For enquiries, showroom visits, customisation requests or assistance regarding our
              policies, please reach out to us.
            </p>

            <div className={styles.contactBox}>
              <h3 className={styles.contactBrand}>CARATS BY GRACE</h3>

              <div className={styles.contactGrid}>
                <div className={styles.contactItem}>
                  <MapPin size={18} className={styles.contactIcon} aria-hidden="true" />
                  <div>
                    <span className={styles.contactLabel}>Showroom Address</span>
                    <p className={styles.contactValue}>{STORE_ADDRESS}</p>
                  </div>
                </div>

                <div className={styles.contactItem}>
                  <Phone size={18} className={styles.contactIcon} aria-hidden="true" />
                  <div>
                    <span className={styles.contactLabel}>Contact &amp; WhatsApp</span>
                    <p className={styles.contactValue}>
                      <a href={`tel:${SHOWROOM_PHONE.replace(/\s+/g, '')}`}>
                        {SHOWROOM_PHONE}
                      </a>
                    </p>
                  </div>
                </div>

                <div className={styles.contactItem}>
                  <Mail size={18} className={styles.contactIcon} aria-hidden="true" />
                  <div>
                    <span className={styles.contactLabel}>Email</span>
                    <p className={styles.contactValue}>
                      <a href={`mailto:${SHOWROOM_EMAIL}`}>{SHOWROOM_EMAIL}</a>
                    </p>
                  </div>
                </div>

                <div className={styles.contactItem}>
                  <Clock size={18} className={styles.contactIcon} aria-hidden="true" />
                  <div>
                    <span className={styles.contactLabel}>Business Hours</span>
                    <p className={styles.contactValue}>{STORE_HOURS}</p>
                  </div>
                </div>

                <div className={styles.contactItem}>
                  <Instagram size={18} className={styles.contactIcon} aria-hidden="true" />
                  <div>
                    <span className={styles.contactLabel}>Instagram</span>
                    <p className={styles.contactValue}>
                      <a href={INSTAGRAM_LINK} target="_blank" rel="noopener noreferrer">
                        @caratsbygrace
                      </a>
                    </p>
                  </div>
                </div>
              </div>

              <div className={styles.contactActions}>
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.primaryBtn}
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  <span>Message on WhatsApp</span>
                </a>
                <Link to="/collections" className={styles.secondaryBtn}>
                  Explore Jewellery Collection
                </Link>
              </div>
            </div>
          </SectionReveal>
        </div>
      </div>
    </main>
  );
}
