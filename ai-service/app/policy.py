def grade(p: float) -> dict:
    confidence = max(p, 1-p)
    return dict(aiGrade='LOAI_1' if p >= .8 else 'LOAI_2' if p >= .5 else 'LOAI_BO',
                confidence=confidence, requiresManualReview=confidence < .8,
                qualityScore=round(p*100), probabilities=dict(fresh=p, rotten=1-p))
