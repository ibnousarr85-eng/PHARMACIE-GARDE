import { describe, expect, it } from "vitest";
import { supabase } from "@/integrations/supabase/client";

describe("public catalogue permissions", () => {
  it("keeps medicine reads public", async () => {
    const { data, error } = await supabase.from("medicines").select("id").limit(1);
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
  });
});
