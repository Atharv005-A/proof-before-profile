// The one assessment task. Tests are data so the same list drives the browser runner,
// the server's pass count and the employer's evidence view.
export const TASK_ID = "order-summary";
export const ROLE_TITLE = "Junior JavaScript Developer";

export const STARTER_CODE = `function summarizeOrders(orders) {
  // Write your solution here
}
`;

export type TaskOrder = { customer: string; amount: unknown; status: string };
export type TaskSummary = { customer: string; total: number; orders: number };
export type TaskTest = {
  id: string;
  name: string;
  adversarial: boolean;
  input: TaskOrder[];
  expected: TaskSummary[];
};

export const TESTS: TaskTest[] = [
  {
    id: "t1",
    name: "Adds up each customer's orders",
    adversarial: false,
    input: [
      { customer: "Meera", amount: 100, status: "paid" },
      { customer: "Dev", amount: 50, status: "paid" },
      { customer: "Meera", amount: 25.5, status: "paid" },
    ],
    expected: [
      { customer: "Meera", total: 125.5, orders: 2 },
      { customer: "Dev", total: 50, orders: 1 },
    ],
  },
  {
    id: "t2",
    name: "Ignores cancelled orders",
    adversarial: false,
    input: [
      { customer: "Meera", amount: 100, status: "paid" },
      { customer: "Meera", amount: 900, status: "cancelled" },
      { customer: "Dev", amount: 40, status: "paid" },
    ],
    expected: [
      { customer: "Meera", total: 100, orders: 1 },
      { customer: "Dev", total: 40, orders: 1 },
    ],
  },
  {
    id: "t3",
    name: "Sorts by highest total first",
    adversarial: false,
    input: [
      { customer: "Anu", amount: 10, status: "paid" },
      { customer: "Bala", amount: 300, status: "paid" },
      { customer: "Chitra", amount: 45, status: "paid" },
    ],
    expected: [
      { customer: "Bala", total: 300, orders: 1 },
      { customer: "Chitra", total: 45, orders: 1 },
      { customer: "Anu", total: 10, orders: 1 },
    ],
  },
  {
    id: "t4",
    name: "Breaks ties alphabetically",
    adversarial: true,
    input: [
      { customer: "Zoya", amount: 50, status: "paid" },
      { customer: "Amit", amount: 50, status: "paid" },
    ],
    expected: [
      { customer: "Amit", total: 50, orders: 1 },
      { customer: "Zoya", total: 50, orders: 1 },
    ],
  },
  { id: "t5", name: "Returns an empty list for no orders", adversarial: true, input: [], expected: [] },
  {
    id: "t6",
    name: "Accepts amounts written as text",
    adversarial: true,
    input: [
      { customer: "Meera", amount: "120.50", status: "paid" },
      { customer: "Meera", amount: "30", status: "paid" },
    ],
    expected: [{ customer: "Meera", total: 150.5, orders: 2 }],
  },
  {
    id: "t7",
    name: "Skips invalid and negative amounts",
    adversarial: true,
    input: [
      { customer: "Meera", amount: "abc", status: "paid" },
      { customer: "Meera", amount: -5, status: "paid" },
      { customer: "Meera", amount: null, status: "paid" },
      { customer: "Dev", amount: 20, status: "paid" },
    ],
    expected: [{ customer: "Dev", total: 20, orders: 1 }],
  },
  {
    id: "t8",
    name: "Rounds totals to 2 decimals",
    adversarial: true,
    input: [
      { customer: "Meera", amount: 0.1, status: "paid" },
      { customer: "Meera", amount: 0.2, status: "paid" },
    ],
    expected: [{ customer: "Meera", total: 0.3, orders: 2 }],
  },
];

export type TestResult = { id: string; passed: boolean; error: string | null; output?: string };
