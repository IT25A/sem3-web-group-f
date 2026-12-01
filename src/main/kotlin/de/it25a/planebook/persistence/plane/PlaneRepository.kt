package de.it25a.planebook.persistence.plane

import de.it25a.planebook.domain.Plane
import de.it25a.planebook.persistence.plane.type.PlaneTypeTable
import org.jetbrains.exposed.v1.core.eq
import org.jetbrains.exposed.v1.jdbc.selectAll
import org.jetbrains.exposed.v1.jdbc.transactions.transaction

object PlaneRepository {
    fun get(registration: String): Plane {
        return transaction {
            (PlaneTable innerJoin PlaneTypeTable)
                .selectAll()
                .where { PlaneTable.registration eq registration }
                .single()
                .let(Plane::of)
        }
    }
}