from app.models.box_catalog import ApprovedBox


APPROVED_BOXES: tuple[ApprovedBox, ...] = (
    ApprovedBox(
        code="small_mailer",
        name="Small Mailer",
        length=8,
        width=6,
        height=2,
    ),
    ApprovedBox(
        code="box_12_10_8",
        name="12 x 10 x 8",
        length=12,
        width=10,
        height=8,
    ),
    ApprovedBox(
        code="box_16_12_10",
        name="16 x 12 x 10",
        length=16,
        width=12,
        height=10,
    ),
    ApprovedBox(
        code="box_18_12_12",
        name="18 x 12 x 12",
        length=18,
        width=12,
        height=12,
    ),
    ApprovedBox(
        code="box_24_18_12",
        name="24 x 18 x 12",
        length=24,
        width=18,
        height=12,
    ),
)

