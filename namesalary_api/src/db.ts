import Database from 'better-sqlite3';
import type { User } from './types';
import path from 'node:path';

const db = new Database(path.join(process.cwd(), 'data.db'));

//if table dont exist, create table with name and salary
db.exec(`
    CREATE TABLE IF NOT EXISTS users(
    name TEXT PRIMARY KEY,
    salary REAL NOT NULL
    );
    `);
//count the no. of rows in the users table
const {count} = db.prepare('SELECT COUNT(*) AS count FROM users').get() as {count:number};
if (count === 0){
  //insert data if database is new
    const insert = db.prepare('INSERT INTO users(name, salary) VALUES (?,?)');
    insert.run('Alex', 3000.0);
    insert.run('Bryan', 3500.0);
}

//function to custom my sql 
export function getUsers(
    min: number,
    max: number,
    offset = 0,
    limit? : number,
    sort?: 'NAME' | 'SALARY'
): User[] {
  //will return an array of User obj
  //by default, min max is 0,4000 in routes
    let sql = `SELECT name, salary FROM users WHERE salary BETWEEN ? AND ?`;
    const params: any[] = [min, max];
    if( sort === 'NAME') sql += 'ORDER BY name ASC';
    if ( sort === 'SALARY') sql +='ORDER BY salary ASC';
    if( limit !== undefined){sql += ' LIMIT ?'; params.push(limit);}
    if (offset) {sql += 'OFFSET ?' ; params.push(offset);}
    
    return db.prepare(sql).all(...params) as User[];
}

const UPSERT_SQL = `
    INSERT INTO users (name, salary)
    VALUES (?, ?)
    ON CONFLICT(name) DO UPDATE SET salary = excluded.salary
`;

export function upsertUser(u: User) {
  db.prepare(UPSERT_SQL).run(u.name, u.salary);
}

export function upsertMany(users: User[]) {
  // create stml sql statement
  const stmt = db.prepare(UPSERT_SQL);
  const run = db.transaction((list: User[]) => {
    //db.transaction create function that executes all operations inside single transaction, ensures atomicity
    //for loop to loop through the array of User obj
    for (const u of list) {
      stmt.run(u.name, u.salary);
    }
  });
  run(users);
}

//update existing salary
// export function upsertUser(u: User) {
//   db.prepare(`
//     INSERT INTO users (name, salary)
//     VALUES (?, ?)
//     ON CONFLICT(name) DO UPDATE SET salary = excluded.salary
//     //on conflict runs when there is already an existing row with the name because name is a primary key 
//   `).run(u.name, u.salary);
// }

// export function upsertMany(users: User[]) {
//   // create stml sql statement
//   const stmt = db.prepare(`
//     INSERT INTO users (name, salary)
//     VALUES (?, ?)
//     ON CONFLICT(name) DO UPDATE SET salary = excluded.salary
//   `);
//   const run = db.transaction((list: User[]) => {
//     //db.transaction create function that executes all operations inside single transaction, ensures atomicity
//     //for loop to loop through the array of User obj
//     for (const u of list) {
//       stmt.run(u.name, u.salary);
//     }
//   });
//   run(users);
// }