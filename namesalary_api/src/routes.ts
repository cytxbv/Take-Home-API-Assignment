import express, {Router} from 'express';
import {getUsers, upsertMany} from './db';
import {usersCsv} from './csv';

export const router = Router();
type SortKey = 'NAME' | 'SALARY';

function isSortKey(s: string): s is SortKey {
  return s === 'NAME' || s === 'SALARY';
}
// router.get("/users", (req, res) => {
//   console.log("GET /users called");
//   res.json({ Hello  });
// });

//default min max 0 4000 offset 0 limit undefined
// 
router.get('/', (req,res) =>{
    res.send('Server running')
});

router.get('/users', (req, res) => {
    const min = Number(req.query.min ?? 0);
    const max = Number(req.query.max ?? 4000);
    const offset = Number(req.query.offset ?? 0);
    const limit = req.query.limit !== undefined ? Number(req.query.limit) : undefined;
//if not undefined sort, convert s to uppercase and check if it is either NAME or SALARY
    let sort: SortKey|undefined;
    if(req.query.sort!== undefined){
        const s = String(req.query.sort).toUpperCase();
        if (!isSortKey(s)){
            return res.status(400).json({error:'sort must be name or salary'});
        }
        sort = s ;
    }
//error if min max infinite, min<0, min>0, min > max
    if (!Number.isFinite(min)|| !Number.isFinite(max)|| min < 0 || max < 0||min>max){
        return res.status(400).json({error:'invalid minmax'});
    }
//error if offset < 0 or infinite
    if (offset < 0 || !Number.isFinite(offset)){
        return res.status(400).json({error:'invalid offset'});
    }
//error if limit < 1, defined, infinite
    if (limit !== undefined && (!Number.isFinite(limit)|| limit < 1)){
        return res.status(400).json({error:'invalid limit'});
    }

    const results = getUsers(min, max, offset, limit, sort);
    res.json({results});
    
});

//use Upsert to run insert and on conflict to check whether there is existing row with the name 
//if fail midway, upload is rolled back for atomicity
router.post('/upload', express.urlencoded(), (req, res) => {
  const csvText = String(req.body?.file ?? '');

  if (!csvText) {
    return res.status(400).json({ error: 'missing information' });
  }
  try {
    const users = usersCsv(csvText);
    upsertMany(users);        
    res.json({ success: 1 });
  } catch (err: any) {
    res.status(400).json({ error: err?.message || 'invalid CSV' });
  }
});