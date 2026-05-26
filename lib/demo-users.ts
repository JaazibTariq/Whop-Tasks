export const DANIEL_ID = "10000000-0000-4000-8000-000000000001";
export const JAAZIB_ID = "10000000-0000-4000-8000-000000000002";
export const WHOP_ID = "10000000-0000-4000-8000-000000000003";

export const demoUsers = [
  {
    id: DANIEL_ID,
    label: "Daniel",
    role: "Task poster"
  },
  {
    id: JAAZIB_ID,
    label: "Jaazib",
    role: "Task doer"
  },
  {
    id: WHOP_ID,
    label: "Whop",
    role: "House"
  }
] as const;
