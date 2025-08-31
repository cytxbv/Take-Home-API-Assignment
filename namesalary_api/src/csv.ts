
import type { User} from './types';

export function usersCsv(csvText: string): User[]{
    const rows= csvText.trim().split(/\r?\n/); //new line, windows/mac/linux


    if(rows.length <= 1) throw new Error('CSV missing data');

    const out: User[] = [];

    for (let i = 1; i < rows.length; i++) {
        const line = rows[i]!.trim();
        if (!line)
            continue; //skip blank lines
        const parts = line.split(",");
        if (parts.length !== 2){
            throw new Error(`Row ${i + 1} should have 2 col`);
        }
        //guaranteed that parts have 2 elements
        const[nameCol,salaryCol] = parts as [string,string];
        const name = nameCol.trim();
        //remove commas and spaces
        const salaryNum = Number(salaryCol.trim().replace(/,/g,''));

        if (!name) throw new Error(`Row ${i + 1}: name is empty`);
        if (!Number.isFinite(salaryNum)) throw new Error(`Row ${i + 2}: not a number`);
        //ignore and will not include negative salary
        if (salaryNum < 0) continue; 
        out.push({ name, salary: salaryNum });
  }

  return out;


}