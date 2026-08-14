import { describe, expect, it } from "vitest";

import { companyInfo, siteConfig } from "@/config/site";

describe("public site configuration", () => {
  it("contains no launch placeholder tokens", () => {
    expect(JSON.stringify({ siteConfig, companyInfo })).not.toMatch(
      /\[(?:COMPANY_NAME|ADDRESS|PHONE)\]/,
    );
  });

  it("uses only known public identity and contact details", () => {
    expect(companyInfo.legalName).toBe(siteConfig.name);
    expect(companyInfo.address).toBe("Delaware, United States");
    expect(companyInfo.phone).toBeNull();
    expect(companyInfo.email).toBe("support@heritagekeep.com");
  });
});
