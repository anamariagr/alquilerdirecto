<?php

namespace App\Modules\Properties\Support;

class Areas
{
    /** Los 48 barrios oficiales de la Ciudad Autónoma de Buenos Aires. */
    public const CABA = [
        'Agronomía', 'Almagro', 'Balvanera', 'Barracas', 'Belgrano', 'Boedo',
        'Caballito', 'Chacarita', 'Coghlan', 'Colegiales', 'Constitución',
        'Flores', 'Floresta', 'La Boca', 'La Paternal', 'Liniers', 'Mataderos',
        'Monserrat', 'Monte Castro', 'Nueva Pompeya', 'Núñez', 'Palermo',
        'Parque Avellaneda', 'Parque Chacabuco', 'Parque Chas', 'Parque Patricios',
        'Puerto Madero', 'Recoleta', 'Retiro', 'Saavedra', 'San Cristóbal',
        'San Nicolás', 'San Telmo', 'Vélez Sarsfield', 'Versalles', 'Villa Crespo',
        'Villa del Parque', 'Villa Devoto', 'Villa General Mitre', 'Villa Lugano',
        'Villa Luro', 'Villa Ortúzar', 'Villa Pueyrredón', 'Villa Real',
        'Villa Riachuelo', 'Villa Santa Rita', 'Villa Soldati', 'Villa Urquiza',
    ];

    /** Localidades/partidos del Gran Buenos Aires más buscados para alquiler. */
    public const GBA = [
        'Vicente López', 'San Isidro', 'San Fernando', 'Tigre', 'Escobar', 'Pilar',
        'San Martín', 'Tres de Febrero', 'Morón', 'Ituzaingó', 'Hurlingham',
        'Merlo', 'Moreno', 'La Matanza', 'Lomas de Zamora', 'Lanús', 'Avellaneda',
        'Quilmes', 'Almirante Brown', 'Berazategui', 'Florencio Varela',
        'Esteban Echeverría',
    ];

    public static function all(): array
    {
        return array_merge(self::CABA, self::GBA);
    }
}
