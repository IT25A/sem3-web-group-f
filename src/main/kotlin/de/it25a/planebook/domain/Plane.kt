package de.it25a.planebook.domain

import de.it25a.planebook.persistence.plane.PlaneTable
import org.jetbrains.exposed.v1.core.ResultRow

data class Plane(
    val registration: PlaneRegistration,
    val type: PlaneType,
) {
    companion object {
        fun of(row: ResultRow) = Plane(
            registration = PlaneRegistration(row[PlaneTable.registration]),
            type = PlaneType.of(row)
        )
    }
}