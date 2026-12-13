
from rest_framework import serializers
from .models import Booking


class BookingSerializer(serializers.ModelSerializer):

    event_name = serializers.CharField(
        source='event.name',
        read_only=True
    )

    class Meta:
        model = Booking

        fields = [
            'id',
            'event',
            'event_name',
            'tickets',
            'total_price',
            'booking_date',
            'status',
        ]

        read_only_fields = [
            'id',
            'total_price',
            'booking_date',
            'status',
        ]
