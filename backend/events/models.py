from django.db import models

# Create your models here.


class Event(models.Model):

    CATEGORY_CHOICES = [
        ('concert', 'Concert'),
        ('conference', 'Conference'),
        ('sports', 'Sports'),
        ('theatre', 'Theatre'),
    ]

    event_code = models.CharField(max_length=20, unique=True)

    name = models.CharField(max_length=200)

    venue = models.CharField(max_length=200)

    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES
    )

    date_time = models.DateTimeField()

    ticket_price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    available_seats = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.name