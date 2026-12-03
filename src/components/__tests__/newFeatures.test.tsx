import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { PROOFS } from '../../data/proofs';
import { blocksFromProof } from '../../book/proofBlocks';
import { ProofBlocks } from '../ProofBlocks';
import { HavelHakimiSelfRun, PruferDecodeSelfRun } from '../labs/SelfRunPanels';

describe('ProofBlocks UI', () => {
  beforeEach(() => localStorage.clear());

  it('solves a puzzle by tapping lines in the right order, then records it', () => {
    const proof = Object.values(PROOFS)[0];
    const { container } = render(<ProofBlocks proof={proof} />);
    const correct = blocksFromProof(proof, 'exam');
    for (const b of correct) {
      const bank = [...container.querySelectorAll<HTMLButtonElement>('.pb-bank-block')];
      const btn = bank.find((el) => el.textContent?.includes(b.text.split('$')[0].trim().slice(0, 20)));
      expect(btn).toBeTruthy();
      fireEvent.click(btn!);
    }
    fireEvent.click(screen.getByRole('button', { name: /بررسی/ }));
    expect(screen.getByText(/آفرین! برهان را کامل/)).toBeTruthy();
    expect(localStorage.getItem('gtb-proof-blocks-v1')).toContain(proof.id);
  });

  it('hint places the next correct line', () => {
    const proof = Object.values(PROOFS)[1];
    const { container } = render(<ProofBlocks proof={proof} />);
    fireEvent.click(screen.getByRole('button', { name: /راهنما/ }));
    const placed = container.querySelectorAll('.pb-placed');
    expect(placed.length).toBe(1);
    expect(placed[0].textContent).toContain(blocksFromProof(proof, 'exam')[0].text.split('$')[0].trim().slice(0, 12));
  });
});

describe('Self-run panels', () => {
  it('Havel-Hakimi: wrong step explained, right steps advance, verdict accepted', () => {
    render(<HavelHakimiSelfRun start={[3, 3, 2, 2, 2]} />);
    const input = screen.getByLabelText('دنباله‌ی گام بعد');
    fireEvent.change(input, { target: { value: '3,2,2,2' } });
    fireEvent.click(screen.getByRole('button', { name: 'ثبت گام' }));
    expect(screen.getByText(/کم نکردی/)).toBeTruthy();
    fireEvent.change(input, { target: { value: '2,1,1,2' } });
    fireEvent.click(screen.getByRole('button', { name: 'ثبت گام' }));
    expect(screen.getByText(/یادت نرود/)).toBeTruthy();
    fireEvent.change(input, { target: { value: '2,2,1,1' } });
    fireEvent.click(screen.getByRole('button', { name: 'ثبت گام' }));
    fireEvent.click(screen.getByRole('button', { name: /گرافی است/ }));
    expect(screen.getByText(/هنوز زود است/)).toBeTruthy();
  });

  it('Prüfer decode: wrong pick explained, reveal finishes the tree', () => {
    render(<PruferDecodeSelfRun code={[1, 1, 8, 8, 1, 2]} />);
    fireEvent.click(screen.getByRole('button', { name: 'انتخاب 1' }));
    expect(screen.getByText(/هنوز در باقی‌مانده/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'انتخاب 3' }));
    expect(screen.getByText(/یال \{3, 1\}/)).toBeTruthy();
    for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole('button', { name: /این گام را نشانم بده/ }));
    expect(screen.getByText(/درخت ۸ رأسی|درخت 8 رأسی/)).toBeTruthy();
  });
});
