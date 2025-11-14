export function uniqueUser(prefix = 'user') {
  const ts = Date.now();
  return {
    username: `${prefix}_${ts}`,
    password: `Pwd_${ts}!`,
    firstName: 'Test',
    lastName: 'User',
    address: '123 Test St',
    city: 'Testville',
    state: 'TS',
    zipCode: '12345',
    phone: '555-0101',
    ssn: `${Math.floor(100000000 + Math.random() * 899999999)}`,
    email: `test_${ts}@example.com`,
  };
}
