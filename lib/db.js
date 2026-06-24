// lib/db.js
// Universal database wrapper supporting Windows Auth (local) and standard Tedious login (production)

// Since we are running in Next.js backend, dynamic imports allow us to choose the driver at runtime
let driver;

async function getDriver() {
  if (driver) return driver;
  
  const isProduction = process.env.NODE_ENV === 'production' || process.env.USE_TEDIOUS === 'true';
  
  if (isProduction) {
    // Pure JS driver (tedious) works on any OS
    driver = await import('mssql');
  } else {
    // Windows Auth driver (msnodesqlv8) works on Windows without SQL credentials
    driver = await import('mssql/msnodesqlv8');
  }
  return driver;
}

let poolPromise = null;

export async function getDbPool() {
  if (poolPromise) return poolPromise;

  const isProduction = process.env.NODE_ENV === 'production' || process.env.USE_TEDIOUS === 'true';
  const driverModule = await getDriver();
  
  let config;
  if (isProduction || process.env.DATABASE_URL) {
    config = {
      connectionString: process.env.DATABASE_URL || 'Server=localhost;Database=Gradebook;User Id=sa;Password=password123;Encrypt=true;TrustServerCertificate=true;'
    };
  } else {
    // Local Windows Auth (Integrated Security)
    config = {
      connectionString: 'Driver={ODBC Driver 17 for SQL Server};Server=localhost;Database=Gradebook;Trusted_Connection=yes;TrustServerCertificate=yes;'
    };
  }

  poolPromise = driverModule.connect(config)
    .then(pool => {
      console.log(`Connected to SQL Server (${isProduction ? 'Tedious' : 'msnodesqlv8'})`);
      return pool;
    })
    .catch(err => {
      poolPromise = null;
      console.error('SQL Server connection failed:', err);
      throw err;
    });

  return poolPromise;
}

import { executeMockQuery } from './mockDb';

export async function executeQuery(queryText, params = {}) {
  try {
    const pool = await getDbPool();
    const request = pool.request();
    
    // Bind parameters dynamically
    for (const [key, value] of Object.entries(params)) {
      request.input(key, value);
    }
    
    const result = await request.query(queryText);
    return result;
  } catch (err) {
    console.warn(`[Fallback] SQL Server query failed: "${err.message}". Using Mock in-memory database.`);
    return executeMockQuery(queryText, params);
  }
}
