import {
  CustomerField,
  CustomersTableType,
  InvoiceForm,
  InvoicesTable,
  LatestInvoiceRaw,
  Revenue,
} from './definitions';
import { formatCurrency } from './utils';
import { customers, invoices, revenue } from './placeholder-data';

export async function fetchRevenue() {
  try {
    console.log('Fetching revenue data...');
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return revenue;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch revenue data.');
  }
}

export async function fetchLatestInvoices() {
  try {
    const latestInvoices = invoices
      .slice(0, 5)
      .map((invoice) => {
        const customer = customers.find((c) => c.id === invoice.customer_id);
        return {
          id: `${invoice.customer_id}-${invoice.amount}`,
          name: customer?.name || 'Unknown',
          image_url: customer?.image_url || '',
          email: customer?.email || '',
          amount: formatCurrency(invoice.amount),
        };
      });
    return latestInvoices;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch the latest invoices.');
  }
}

export async function fetchCardData() {
  try {
    const numberOfInvoices = invoices.length;
    const numberOfCustomers = customers.length;
    const totalPaidInvoices = formatCurrency(
      invoices.filter((i) => i.status === 'paid').reduce((sum, i) => sum + i.amount, 0)
    );
    const totalPendingInvoices = formatCurrency(
      invoices.filter((i) => i.status === 'pending').reduce((sum, i) => sum + i.amount, 0)
    );

    return {
      numberOfCustomers,
      numberOfInvoices,
      totalPaidInvoices,
      totalPendingInvoices,
    };
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch card data.');
  }
}

const ITEMS_PER_PAGE = 6;
export async function fetchFilteredInvoices(
  query: string,
  currentPage: number,
) {
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;

  try {
    const filtered = invoices.filter((invoice) => {
      const customer = customers.find((c) => c.id === invoice.customer_id);
      return (
        customer?.name.toLowerCase().includes(query.toLowerCase()) ||
        customer?.email.toLowerCase().includes(query.toLowerCase()) ||
        invoice.amount.toString().includes(query) ||
        invoice.status.includes(query)
      );
    });

    return filtered.slice(offset, offset + ITEMS_PER_PAGE).map((invoice) => {
      const customer = customers.find((c) => c.id === invoice.customer_id);
      return {
        id: `${invoice.customer_id}-${invoice.amount}`,
        amount: invoice.amount,
        date: invoice.date,
        status: invoice.status as "pending" | "paid",
        name: customer?.name || 'Unknown',
        email: customer?.email || '',
        image_url: customer?.image_url || '',
      };
    });
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch invoices.');
  }
}

export async function fetchInvoicesPages(query: string) {
  try {
    const filtered = invoices.filter((invoice) => {
      const customer = customers.find((c) => c.id === invoice.customer_id);
      return (
        customer?.name.toLowerCase().includes(query.toLowerCase()) ||
        customer?.email.toLowerCase().includes(query.toLowerCase()) ||
        invoice.amount.toString().includes(query) ||
        invoice.status.includes(query)
      );
    });
    return Math.ceil(filtered.length / ITEMS_PER_PAGE);
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch total number of invoices.');
  }
}

export async function fetchInvoiceById(id: string) {
  try {
    // Hack: find by amount if id is a mock combo
    const amountStr = id.split('-').pop();
    const invoice = invoices.find((i) => i.amount.toString() === amountStr);
    
    if (invoice) {
      return {
        id: id,
        customer_id: invoice.customer_id,
        amount: invoice.amount / 100, // mock format
        status: invoice.status as "pending" | "paid",
      };
    }
    return undefined;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch invoice.');
  }
}

export async function fetchCustomers() {
  try {
    return customers.map(c => ({ id: c.id, name: c.name }));
  } catch (err) {
    console.error('Database Error:', err);
    throw new Error('Failed to fetch all customers.');
  }
}

export async function fetchFilteredCustomers(query: string) {
  try {
    return customers.filter(c => c.name.toLowerCase().includes(query.toLowerCase())).map(customer => {
      const customerInvoices = invoices.filter(i => i.customer_id === customer.id);
      return {
        ...customer,
        total_invoices: customerInvoices.length,
        total_pending: formatCurrency(customerInvoices.filter(i => i.status === 'pending').reduce((s, i) => s + i.amount, 0)),
        total_paid: formatCurrency(customerInvoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.amount, 0)),
      };
    });
  } catch (err) {
    console.error('Database Error:', err);
    throw new Error('Failed to fetch customer table.');
  }
}
