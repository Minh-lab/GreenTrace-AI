def test_policy_boundaries():
    from app.policy import grade
    for p, expected, review in [(0, 'LOAI_BO', False), (.2, 'LOAI_BO', False),
                                (.4999, 'LOAI_BO', True), (.5, 'LOAI_2', True),
                                (.79999, 'LOAI_2', True), (.8, 'LOAI_1', False),
                                (1, 'LOAI_1', False)]:
        result = grade(p)
        assert result['aiGrade'] == expected
        assert result['requiresManualReview'] is review
        assert result['confidence'] == max(p, 1-p)
        assert result['qualityScore'] == round(100*p)
        assert result['probabilities'] == dict(fresh=p, rotten=1-p)
