import type { Metadata } from "next";

import { LegalPage } from "@/components/site/legal-page";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description:
    "Flat-rate £3.99 postage and packaging via Royal Mail, 2 to 3 working day delivery aim. 14-day returns on unused badges in original condition.",
};

// Template content. Owner: review against your final policy before launch.
export default function ShippingReturnsPage() {
  return (
    <LegalPage title="Shipping & Returns" updated="June 2026">
      <h2>Shipping</h2>
      <p>
        We ship across the United Kingdom via <strong>Royal Mail</strong> at a{" "}
        <strong>flat rate of £3.99</strong> per order for postage and packaging,
        free on orders over £65.
        Orders are dispatched within <strong>1 to 3 working days</strong>, with a
        delivery aim of <strong>2 to 3 working days</strong> once posted.
      </p>
      <p>
        Want it tracked? <strong>Royal Mail Tracked 24</strong> is available at
        checkout for a flat <strong>£4.99</strong>, with a next working day
        delivery aim once posted and tracking to your door.
      </p>
      <p>
        Need it sooner? <strong>Royal Mail Guaranteed Next Day</strong> is
        available at checkout for a flat <strong>£15</strong>. Order by 12pm
        Mon&ndash;Fri for next working day delivery.
      </p>
      <p>
        <strong>Christmas last order dates:</strong> order by{" "}
        <strong>18 December</strong> for standard delivery (£3.99), or by{" "}
        <strong>12pm on 22 December</strong> for Royal Mail Guaranteed Next Day.
      </p>
      <p>
        You will receive an email confirmation when your order is placed, and a
        further note once it has been sent. We currently ship to UK addresses
        only.
      </p>

      <h2>Returns</h2>
      <p>
        If a badge is not right for you, you may return it within{" "}
        <strong>14 days of receipt</strong>. To be eligible, the item must be{" "}
        <strong>unused and in its original condition and packaging</strong>.
      </p>
      <ul>
        <li>Contact us first so we can confirm your return and the address.</li>
        <li>
          <strong>
            You are responsible for the cost of return shipping
          </strong>{" "}
          for change-of-mind returns. We only cover return postage when an item
          is faulty, damaged or not as described.
        </li>
        <li>
          We recommend a tracked service, as we cannot refund items that do not
          reach us.
        </li>
      </ul>
      <p>
        Once your return arrives and has been checked, we will refund the price
        of the badge to your original payment method. Original shipping charges
        are non-refundable unless the item arrived faulty or incorrect.
      </p>

      <h2>Ordering the correct size</h2>
      <p>
        <strong>
          Choosing the correct badge and size is your responsibility.
        </strong>{" "}
        Please check the dimensions and measure your existing badges before
        ordering to make sure they are compatible. We are not liable for badges
        ordered in the wrong size or for the wrong vehicle.
      </p>
      <p>
        A wrong-size or change-of-mind order is treated as a standard return
        under the 14 days above: the badge must be unused and in its original
        condition, and you are responsible for the cost of return shipping. This
        does not affect your rights where an item is faulty, damaged or not as
        described.
      </p>

      <h2>Faulty or incorrect items</h2>
      <p>
        If an item arrives damaged, faulty, not as described, or we have sent you
        the wrong item by mistake, message us within 14 days and we will put it
        right with a replacement or a full refund, including postage. In these
        cases <strong>we cover the cost of return shipping</strong>.
      </p>

      <h2>Questions</h2>
      <p>
        For anything to do with shipping or returns, email{" "}
        <a href="mailto:thebadgecollectiveuk@gmail.com">
          thebadgecollectiveuk@gmail.com
        </a>{" "}
        or message us on WhatsApp.
      </p>
    </LegalPage>
  );
}
