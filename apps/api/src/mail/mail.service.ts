import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createTransport, type Transporter } from "nodemailer";
import { backInStock, passwordReset, customerConfirmation, contactMessage, customerStatusUpdate, shopNewOrder, type Mail, type OrderDto, type Shop } from "./templates";

@Injectable()
export class MailService {
  private readonly log = new Logger(MailService.name);
  private readonly transporter: Transporter | null;
  private readonly from: string;
  private readonly notifyTo: string | undefined;
  private readonly shop: Shop;

  constructor(config: ConfigService) {
    const user = config.get<string>("SMTP_USER");
    const pass = config.get<string>("SMTP_PASS");
    const port = Number(config.get("SMTP_PORT") ?? 465);
    this.shop = {
      name: config.get("SHOP_NAME") ?? "MedStore",
      phone: config.get("SHOP_PHONE") ?? "+216 71 000 000",
      address: config.get("SHOP_ADDRESS") ?? "12 rue de la Liberté, 1002 Tunis",
      webUrl: (config.get<string>("WEB_URL") ?? "http://localhost:3000").replace(/\/$/, ""),
    };
    this.notifyTo = config.get<string>("ORDER_NOTIFY_EMAIL") || undefined;
    this.from = config.get<string>("MAIL_FROM") || `"${this.shop.name}" <${user ?? "no-reply@localhost"}>`;
    this.transporter =
      user && pass
        ? createTransport({
            host: config.get("SMTP_HOST") ?? "smtp.gmail.com",
            port,
            secure: config.get("SMTP_SECURE") !== undefined ? config.get("SMTP_SECURE") === "true" : port === 465,
            auth: { user, pass },
            connectionTimeout: 10_000,
            socketTimeout: 15_000,
          })
        : null;
    if (!this.transporter) this.log.warn("SMTP_USER / SMTP_PASS non définis : les e-mails sont affichés dans la console, pas envoyés.");
  }

  private async send(to: string, mail: Mail) {
    if (!this.transporter) {
      this.log.log(`[e-mail non envoyé] À : ${to} | Objet : ${mail.subject}\n${mail.text}`);
      return;
    }
    await this.transporter.sendMail({ from: this.from, to, subject: mail.subject, html: mail.html, text: mail.text });
  }

  /** Never awaited by callers and never throws: a mail problem must not break an order. */
  private background(jobs: Promise<void>[], what: string) {
    void Promise.allSettled(jobs).then((results) => {
      for (const r of results) if (r.status === "rejected") this.log.error(`Échec d'envoi (${what}) : ${(r.reason as Error)?.message ?? r.reason}`);
    });
  }

  orderCreated(order: OrderDto) {
    const jobs = [this.send(order.customer.email, customerConfirmation(order, this.shop))];
    if (this.notifyTo) jobs.push(this.send(this.notifyTo, shopNewOrder(order, this.shop)));
    this.background(jobs, `commande ${order.number}`);
  }

  /** Message du formulaire de contact : envoyé à la boutique, avec Reply-To = visiteur. */
  async contact(msg: { name: string; email: string; subject: string; message: string }) {
    const to = this.notifyTo ?? (this.transporter ? this.from : undefined);
    const mail = contactMessage(msg, this.shop);
    if (!this.transporter || !to) {
      this.log.log(`[contact non envoyé] De : ${msg.email} | ${mail.subject}\n${mail.text}`);
      return;
    }
    await this.transporter.sendMail({ from: this.from, to, replyTo: `"${msg.name.replace(/["\r\n]/g, "")}" <${msg.email}>`, subject: mail.subject, html: mail.html, text: mail.text });
  }

  /** Prévient chaque personne inscrite à l'alerte (envois en arrière-plan, jamais bloquants). */
  backInStock(emails: string[], product: { name: string; slug: string }) {
    const mail = backInStock(product, this.shop);
    this.background(emails.map((e) => this.send(e, mail)), `retour en stock ${product.slug}`);
  }

  orderStatusChanged(order: OrderDto) {
    const mail = customerStatusUpdate(order, this.shop);
    if (mail) this.background([this.send(order.customer.email, mail)], `statut ${order.number}`);
  }

  passwordReset(to: string, firstName: string, token: string) {
    const link = `${this.shop.webUrl}/compte/reinitialiser?token=${token}`;
    this.background([this.send(to, passwordReset(link, firstName, this.shop))], "mot de passe oublié");
  }
}
