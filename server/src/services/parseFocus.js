const { parse, CsvError } = require('csv-parse/sync');
const Decimal = require('../utils/Decimal');
const { z } = require('zod');
const AppError = require('../utils/AppError');

const required = ['ChargePeriodStart', 'ServiceName', 'BilledCost', 'BillingCurrency'];
const date = z.iso.date();
const timestamp = z.iso.datetime({ offset: true });

function headers(names) {
  if (names.some(name => !name) || new Set(names).size !== names.length) {
    throw new AppError(400, 'Column names must be present and unique.');
  }
  const missing = required.filter(name => !names.includes(name));
  if (missing.length) {
    throw new AppError(400, 'Missing columns: ' + missing.join(', '));
  }
  return names;
}

function parseTime(value, line, column) {
  const schema = value.length === 10 ? date : timestamp;
  const time = Date.parse(value);
  if (!schema.safeParse(value).success || !Number.isFinite(time)) {
    throw new AppError(400, 'Invalid ' + column + ' on row ' + line + '. Use an ISO date or timestamp with a time zone.');
  }
  return time;
}

function readCharge(record, line, currency) {
  const start = parseTime(record.ChargePeriodStart, line, 'ChargePeriodStart');
  if (record.ChargePeriodEnd !== undefined) {
    const end = parseTime(record.ChargePeriodEnd, line, 'ChargePeriodEnd');
    if (end <= start) {
      throw new AppError(400, 'ChargePeriodEnd must be after ChargePeriodStart on row ' + line + '.');
    }
  }
  if (record.BillingCurrency.toUpperCase() !== currency) {
    throw new AppError(400, 'Row ' + line + ' must use ' + currency + '. Currency conversion is unavailable.');
  }
  const service = record.ServiceName;
  const provider = record.ServiceProviderName || record.ProviderName || 'Unspecified';
  const region = record.RegionName || record.RegionId || 'Unspecified';
  const account = record.BillingAccountId || record.BillingAccountName || 'Unspecified';
  if (!service || [service, provider, region, account].some(value => value.length > 250)) {
    throw new AppError(400, 'Row ' + line + ' needs a service and labels of 250 characters or fewer.');
  }

  const value = record.BilledCost;
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d{1,3})?$/i.test(value) || value.length > 60) {
    throw new AppError(400, 'Invalid BilledCost on row ' + line + '.');
  }
  const amount = new Decimal(value);
  if (amount.abs().gt('1e12') || amount.sd() > 34 || amount.dp() > 30) {
    throw new AppError(400, 'BilledCost outside the supported range on row ' + line + '.');
  }
  return {
    day: new Date(start).toISOString().slice(0, 10),
    service, provider, region, account,
    cost: amount.toString(),
  };
}

function parseFocus(buffer, currency) {
  let input;
  try {
    input = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    throw new AppError(400, 'Save the CSV as UTF-8 and try again.');
  }

  let total = new Decimal(0);
  let start;
  let end;
  let count = 0;
  let charges;
  try {
    charges = parse(input, {
      columns: headers,
      skip_empty_lines: true,
      trim: true,
      max_record_size: 128 * 1024,
      on_record(record, context) {
        count++;
        if (count > 25000) {
          throw new AppError(413, 'Split the file into batches of 25,000 rows or fewer.');
        }
        const charge = readCharge(record, context.lines, currency);
        total = total.plus(charge.cost);
        if (!start || charge.day < start) {
          start = charge.day;
        }
        if (!end || charge.day > end) {
          end = charge.day;
        }
        return charge;
      },
    });
  } catch (error) {
    if (error instanceof CsvError) {
      throw new AppError(400, 'Check quotes, field sizes and column count near row ' + error.lines + '.');
    }
    throw error;
  }
  if (!charges.length) {
    throw new AppError(400, 'The CSV contains no charges.');
  }
  return { charges, rowCount: count, start, end, total: total.toSignificantDigits(34).toString() };
}

module.exports = parseFocus;
