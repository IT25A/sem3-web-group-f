package de.it25a.planebook.domain

import de.it25a.planebook.persistence.plane.type.PlaneTypeTable
import org.jetbrains.exposed.v1.core.ResultRow

data class PlaneType(
    val icaoName: String,
    val manufacturer: String
) {
    companion object {
        fun of(row: ResultRow) = PlaneType(
            icaoName = row[PlaneTypeTable.icaoName],
            manufacturer = row[PlaneTypeTable.manufacturer]
        )
    }
}