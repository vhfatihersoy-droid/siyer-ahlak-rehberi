import test from 'node:test';
import assert from 'node:assert/strict';
import { awardGameProgress, matchingRounds, cleanClue } from '../src/services/kidsGameProgress.js';
import { kidsMatchingPairsData, kidsRiddlesData, kidsScenariosData } from '../src/data/siyerData.js';

test('a new game completion earns stars once; replay and repeated clicks cannot award them again',()=>{
  let ids=['mp1'],stars=35;
  for(const id of ['mp2','mp2','mp1','mp2']){const result=awardGameProgress(ids,id,10);ids=result.ids;stars+=result.points;}
  assert.deepEqual(ids,['mp1','mp2']);assert.equal(stars,45);
  // Replaying the visual board does not clear the persisted earned IDs.
  const result=awardGameProgress(ids,'mp2',10);assert.equal(result.points,0);assert.deepEqual(result.ids,ids);
});
test('matching rounds preserve every original pair and keep boards to three pairs',()=>{
  const rounds=matchingRounds(kidsMatchingPairsData);
  assert.ok(rounds.every(r=>r.length>0&&r.length<=3));
  assert.deepEqual(rounds.flat(),kidsMatchingPairsData);
  assert.equal(new Set(rounds.flat().map(x=>x.id)).size,kidsMatchingPairsData.length);
});
test('clues remain intact without duplicated labels, and game answers are valid',()=>{
  assert.equal(cleanClue('1. İpucu: Bir dost.'),'Bir dost.');
  assert.equal(cleanClue('Clue 2: A friend.'),'A friend.');
  for(const riddle of kidsRiddlesData){assert.ok(riddle.clues.every(c=>cleanClue(c).length>10));assert.ok(riddle.options[riddle.correctIndex]);}
  for(const scene of kidsScenariosData)assert.equal(scene.options.filter(o=>o.isCorrect).length,1);
});
