import { describe, it, expect, beforeEach, beforeAll, vi } from "vitest";
import { api } from "./api";

describe("Frontend API Client & Cookie Auth", () => {
  let mockStorage: Record<string, string> = {};

  beforeAll(() => {
    const localStorageMock = {
      getItem: (key: string) => mockStorage[key] || null,
      setItem: (key: string, value: string) => {
        mockStorage[key] = value;
      },
      removeItem: (key: string) => {
        delete mockStorage[key];
      },
      clear: () => {
        mockStorage = {};
      },
    };
    global.localStorage = localStorageMock as any;
  });

  beforeEach(() => {
    mockStorage = {};
    vi.restoreAllMocks();
  });

  it("api.auth.login should not store auth tokens in localStorage", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        token: "server-jwt-token",
        user: { id: "spec-admin", email: "admin@synapsis.org.pl" },
      }),
    });

    await api.auth.login("admin@synapsis.org.pl", "synapsis2026");
    expect(Object.keys(mockStorage)).toHaveLength(0);
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/auth/login",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
      })
    );
  });

  it("api.auth.logout should call /api/auth/logout with credentials", () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    api.auth.logout();
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/auth/logout",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
      })
    );
  });

  it("api.auth.login should fall back to demo login offline if fetch fails", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("Network offline"));

    const res = await api.auth.login("admin@synapsis.org.pl", "synapsis2026");
    expect(res.user.email).toBe("admin@synapsis.org.pl");
    expect(res.token).toBeUndefined();
    expect(mockStorage["unaited_pfron_jwt_v1"]).toBeUndefined();
  });

  it("api.attachments.createDownloadTicket requests ticket using credentials include", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, ticket: "mock-nonce-abc-123", downloadUrl: "/api/attachments/att-1?ticket=mock-nonce-abc-123" }),
    });

    const ticket = await api.attachments.createDownloadTicket("att-1");
    expect(ticket).toBe("mock-nonce-abc-123");
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/attachments/att-1/ticket",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
      })
    );
  });

  it("api.attachments.getDownloadUrl produces URL with single-use nonce ticket", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, ticket: "safe-nonce-xyz" }),
    });

    const mockAttachment = {
      id: "att-42",
      name: "dokument.pdf",
      size: 1024,
      type: "pdf" as const,
      uploadedAt: "2026-09-13T20:00:00Z",
      uploadedBy: "Admin",
      url: "/api/attachments/att-42",
    };

    const downloadUrl = await api.attachments.getDownloadUrl(mockAttachment);
    expect(downloadUrl).toContain("ticket=safe-nonce-xyz");
    expect(downloadUrl).toContain("download=1");
    expect(downloadUrl).toContain("filename=dokument.pdf");
  });
});
