import { ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { normalizePhone } from "../common/governorates";
import { AccountService } from "./account.service";

const SECRET = "x".repeat(40);
const jwt = new JwtService({ secret: SECRET, signOptions: { expiresIn: "8h" } });
const config = { get: (k: string) => (k === "JWT_SECRET" ? SECRET : undefined) } as unknown as ConfigService;
const customer = { id: "c1", email: "a@b.tn", phone: "21620123456", firstName: "A", lastName: "B", passwordHash: "x", createdAt: new Date(), updatedAt: new Date() };
const svc = new AccountService({} as never, jwt, config);
const ctx = (authorization: string) => ({ switchToHttp: () => ({ getRequest: () => ({ headers: { authorization } }) }) }) as unknown as ExecutionContext;

describe("customer vs admin tokens", () => {
  it("a customer token is NOT accepted by the admin guard", async () => {
    const token = await (svc as unknown as { sign: (c: typeof customer) => Promise<string> }).sign(customer);
    await expect(new JwtAuthGuard(jwt).canActivate(ctx(`Bearer ${token}`))).rejects.toBeInstanceOf(UnauthorizedException);
  });
  it("an admin token is NOT accepted as a customer", async () => {
    const adminToken = await jwt.signAsync({ sub: "a1", email: "admin@x.tn", name: "Admin" });
    expect(await svc.customerIdFromHeader(`Bearer ${adminToken}`)).toBeNull();
  });
  it("a customer token identifies the customer; garbage or missing header gives null", async () => {
    const token = await (svc as unknown as { sign: (c: typeof customer) => Promise<string> }).sign(customer);
    expect(await svc.customerIdFromHeader(`Bearer ${token}`)).toBe("c1");
    expect(await svc.customerIdFromHeader("Bearer nope")).toBeNull();
    expect(await svc.customerIdFromHeader(undefined)).toBeNull();
  });
});

describe("normalizePhone", () => {
  it.each([["20 123 456", "21620123456"], ["+216 20 123 456", "21620123456"], ["00216 20123456", "21620123456"]])("%s", (i, o) => expect(normalizePhone(i)).toBe(o));
});
